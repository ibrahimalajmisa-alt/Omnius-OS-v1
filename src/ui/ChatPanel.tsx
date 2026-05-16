import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { fsApi } from '../lib/fs';
import { Send, Bot, User, X, Check, Copy, Settings } from 'lucide-react';
import Markdown from 'react-markdown';

interface ChatMessage {
  role: 'user' | 'ai';
  text: string;
}

export default function ChatPanel() {
  const { openFiles, isChatOpen, toggleChat, updateFileContent, closeFile, refreshFiles, openFile, saveFile, aiProvider, aiModel, aiApiKey, setAiSettings } = useStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [appliedActions, setAppliedActions] = useState<Set<string>>(new Set());
  const [orModels, setOrModels] = useState<{id: string, name: string}[]>([]);

  // Settings Temp State
  const [tempProvider, setTempProvider] = useState(aiProvider);
  const [tempModel, setTempModel] = useState(aiModel);
  const [tempApiKey, setTempApiKey] = useState(aiApiKey);

  useEffect(() => {
    setTempProvider(aiProvider);
    setTempModel(aiModel);
    setTempApiKey(aiApiKey);
  }, [aiProvider, aiModel, aiApiKey, showSettings]);

  useEffect(() => {
    if (tempProvider === 'openrouter' && orModels.length === 0) {
      fetch('https://openrouter.ai/api/v1/models')
        .then(res => res.json())
        .then(data => {
           if (data.data) {
             // Sort alphabetically
             const sorted = data.data.map((m: any) => ({ id: m.id, name: m.name })).sort((a: any, b: any) => a.id.localeCompare(b.id));
             setOrModels(sorted);
           }
        })
        .catch(console.error);
    }
  }, [tempProvider, orModels.length]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (!isChatOpen) return null;

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          contextFiles: openFiles.map(f => ({ path: f.path, content: f.content })),
          provider: aiProvider,
          model: aiModel,
          apiKey: aiApiKey
        })
      });

      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Failed to fetch AI response');
      
      setMessages(prev => [...prev, { role: 'ai', text: data.response }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'ai', text: `**Error:** ${err.message}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  const applyAction = async (act: any, actionKey: string) => {
    try {
      if (act.action === 'write') {
        const isOpen = openFiles.some(f => f.path === act.path);
        await fsApi.writeFile(act.path, act.content);
        if (isOpen) {
           updateFileContent(act.path, act.content);
           await saveFile(act.path); // Clear dirty flag via store
        } else {
           await openFile(act.path);
        }
        await refreshFiles();
      } else if (act.action === 'delete') {
         await fsApi.delete(act.path);
         closeFile(act.path);
         await refreshFiles();
      }
      setAppliedActions(prev => new Set(prev).add(actionKey));
    } catch(e) {
      console.error("Failed to apply action:", e);
    }
  };

  const CodeBlock = ({ node, inline, className, children, ...props }: any) => {
    const [copied, setCopied] = useState(false);
    const match = /language-(\w+)/.exec(className || '');
    
    // Find message index somehow, but for now we can rely on a random or hash based key
    // Since CodeBlock doesn't easily know its message index from react-markdown, 
    // we use the content hash as a simple key.
    
    const handleCopy = () => {
      navigator.clipboard.writeText(String(children).replace(/\n$/, ''));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    if (!inline && match) {
      const language = match[1];

      if (language === 'omnius-patch') {
        try {
          const rawContent = Array.isArray(children) ? children.join('') : String(children);
          const actions = JSON.parse(rawContent);
          
          return (
            <div className="flex flex-col gap-3 my-3 w-full">
              {actions.map((act: any, idx: number) => {
                const actionKey = `${rawContent.length}-${idx}-${act.path}`;
                const isApplied = appliedActions.has(actionKey);
                
                return (
                  <div key={idx} className="border border-[#3c3c3c] rounded-md bg-[#1e1e1e] overflow-hidden w-full">
                    <div className="bg-[#2d2d2d] px-3 py-1.5 text-xs flex justify-between items-center border-b border-[#3c3c3c]">
                      <span className="font-mono text-[#cccccc]">
                        <span className={act.action === 'write' ? 'text-green-400' : 'text-red-400'}>
                          {act.action.toUpperCase()}
                        </span>: {act.path}
                      </span>
                      <button 
                        onClick={() => applyAction(act, actionKey)}
                        disabled={isApplied}
                        className={`flex items-center space-x-1 px-2 py-0.5 rounded transition-colors text-[10px] uppercase font-bold ${isApplied ? 'bg-[#007acc]/20 text-[#007acc] cursor-not-allowed' : 'bg-[#007acc] text-white hover:bg-[#0e639c]'}`}
                      >
                        {isApplied ? <><Check className="w-3 h-3" /><span>Applied</span></> : <span>Apply</span>}
                      </button>
                    </div>
                    {act.action === 'write' && (
                      <pre className="p-3 overflow-x-auto text-[11px] font-mono leading-relaxed text-[#ce9178] no-scrollbar max-h-48 whitespace-pre">
                        {act.content}
                      </pre>
                    )}
                  </div>
                );
              })}
            </div>
          );
        } catch (err) {
          console.error("Failed to parse patch:", err);
          return <div className="text-red-400 text-xs">Failed to render patch block.</div>;
        }
      }

      return (
        <div className="rounded-md overflow-hidden border border-[#3c3c3c] my-3 bg-[#1e1e1e]">
          <div className="bg-[#2d2d2d] px-3 py-1.5 text-xs text-[#cccccc] flex justify-between items-center border-b border-[#3c3c3c]">
            <span className="font-mono text-[#519aba]">{match[1]}</span>
            <button 
              onClick={handleCopy}
              className="flex items-center space-x-1 hover:text-white px-2 py-0.5 rounded transition-colors"
            >
              {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
              <span className="text-[10px]">{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="p-3 overflow-x-auto text-[12px] font-mono leading-relaxed text-[#ce9178] no-scrollbar">
            <code className={className} {...props}>
              {children}
            </code>
          </pre>
        </div>
      );
    }
    
    return (
      <code className="bg-[#333] text-[#ce9178] px-1.5 py-0.5 rounded text-[12px] font-mono mx-0.5" {...props}>
        {children}
      </code>
    );
  };

  return (
    <div className="w-[340px] bg-[#252526] border-l border-[#333] flex flex-col h-full shrink-0 shadow-xl">
      <div className="flex items-center justify-between px-4 h-10 shrink-0 border-b border-[#333]">
        <div className="flex items-center space-x-2 text-[#cccccc]">
          <Bot className="w-4 h-4 text-[#519aba]" />
          <span className="text-[11px] font-semibold uppercase tracking-wider">AI Assistant</span>
        </div>
        <div className="flex items-center space-x-3">
          <Settings className={`w-3.5 h-3.5 cursor-pointer transition-colors ${showSettings ? 'text-white' : 'text-[#999] hover:text-white'}`} onClick={() => setShowSettings(!showSettings)} />
          <X className="w-4 h-4 text-[#999] hover:text-white cursor-pointer" onClick={toggleChat} />
        </div>
      </div>
      
      {showSettings ? (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar bg-[#1e1e1e]">
          <h3 className="text-sm font-semibold text-[#cccccc] mb-4">AI Settings</h3>
          
          <div className="space-y-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] text-[#999] uppercase font-semibold">Provider</label>
              <select 
                value={tempProvider} 
                onChange={(e) => {
                  setTempProvider(e.target.value as any);
                  if (e.target.value === 'openrouter') setTempModel('deepseek/deepseek-coder');
                  else setTempModel('gemini-2.5-flash');
                }}
                className="w-full bg-[#3c3c3c] text-white text-xs p-2 rounded focus:outline-none focus:border-[#007acc] border border-transparent"
              >
                <option value="gemini">Gemini (Built-in)</option>
                <option value="openrouter">OpenRouter (DeepSeek/Qwen)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] text-[#999] uppercase font-semibold">Model</label>
              <input 
                type="text" 
                list={tempProvider === 'openrouter' ? 'or-models' : undefined}
                value={tempModel} 
                onChange={(e) => setTempModel(e.target.value)}
                placeholder={tempProvider === 'openrouter' ? 'e.g. qwen/qwen-2.5-coder-32b-instruct' : 'gemini-2.5-flash'}
                className="w-full bg-[#3c3c3c] text-white text-xs p-2 rounded focus:outline-none focus:border-[#007acc] border border-transparent"
              />
              {tempProvider === 'openrouter' && (
                <>
                  <datalist id="or-models">
                    {orModels.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </datalist>
                  <span className="text-[10px] text-[#666]">Start typing or open dropdown to select an OpenRouter model.</span>
                </>
              )}
            </div>

            {tempProvider === 'openrouter' && (
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] text-[#999] uppercase font-semibold">API Key</label>
                <input 
                  type="password" 
                  value={tempApiKey} 
                  onChange={(e) => setTempApiKey(e.target.value)}
                  placeholder="sk-or-v1-..."
                  className="w-full bg-[#3c3c3c] text-white text-xs p-2 rounded focus:outline-none focus:border-[#007acc] border border-transparent"
                />
              </div>
            )}
            
            <button 
              onClick={() => {
                setAiSettings(tempProvider, tempModel, tempApiKey);
                setShowSettings(false);
              }}
              className="mt-4 w-full bg-[#0e639c] hover:bg-[#1177bb] text-white text-xs font-semibold py-2 rounded transition-colors"
            >
              Save Settings
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
        {messages.length === 0 && (
          <div className="flex flex-col items-start w-full">
            <div className="flex items-center mb-1">
              <Bot className="w-4 h-4 mr-2 text-[#519aba]" />
              <span className="text-xs text-[#cccccc] font-medium">Omnius AI</span>
            </div>
            <div className="text-[#cccccc] text-[13px] leading-relaxed pl-6 w-full">
              <p>Welcome! I only have context of your <strong>currently open files</strong>.</p>
              <div className="mt-3 flex flex-col gap-2">
                <button className="text-left px-3 py-1.5 bg-[#3c3c3c] rounded text-xs hover:bg-[#4a4a4a] border border-[#444] transition-colors" onClick={() => setInput('/explain ')}>
                  <span className="text-[#519aba] font-mono mr-2">/explain</span> Explain current file
                </button>
                <button className="text-left px-3 py-1.5 bg-[#3c3c3c] rounded text-xs hover:bg-[#4a4a4a] border border-[#444] transition-colors" onClick={() => setInput('/fix ')}>
                  <span className="text-yellow-400 font-mono mr-2">/fix</span> Suggest fixes
                </button>
                <button className="text-left px-3 py-1.5 bg-[#3c3c3c] rounded text-xs hover:bg-[#4a4a4a] border border-[#444] transition-colors" onClick={() => setInput('/edit ')}>
                  <span className="text-green-400 font-mono mr-2">/edit</span> Modify file
                </button>
              </div>
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className="flex flex-col items-start w-full">
             <div className="flex items-center mb-1">
                {msg.role === 'user' ? (
                  <>
                    <User className="w-4 h-4 mr-2 text-gray-400" />
                    <span className="text-xs text-[#cccccc] font-medium">You</span>
                  </>
                ) : (
                  <>
                    <Bot className="w-4 h-4 mr-2 text-[#519aba]" />
                    <span className="text-xs text-[#cccccc] font-medium">Omnius AI</span>
                  </>
                )}
             </div>
             <div className={`text-[13px] leading-relaxed w-full pl-6 ${
                 msg.role === 'user' 
                  ? 'text-white' 
                  : 'text-[#cccccc]'
               }`}
             >
                {msg.role === 'user' ? (
                   <div className="bg-[#3c3c3c] p-2.5 rounded-md border border-[#444] inline-block">
                     {msg.text}
                   </div>
                ) : (
                    <div className="prose prose-invert prose-sm max-w-none">
                      <Markdown components={{ code: CodeBlock }}>
                        {msg.text}
                      </Markdown>
                    </div>
                )}
             </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex flex-col items-start w-full">
            <div className="flex items-center mb-1">
              <Bot className="w-4 h-4 text-[#519aba] mr-2 animate-pulse" />
              <span className="text-xs text-[#cccccc] font-medium animate-pulse">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      )}

      {!showSettings && (
        <div className="p-4 pt-2 border-t border-[#333] shrink-0 bg-[#252526]">
          <div className="relative flex rounded-md border border-[#3c3c3c] bg-[#3c3c3c] focus-within:border-[#007acc] transition-colors">
            <textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask AI about your open files..."
              className="w-full bg-transparent text-[#cccccc] py-2.5 pl-3 pr-10 text-[13px] focus:outline-none resize-none no-scrollbar placeholder:text-[#858585]"
              rows={2}
            />
            <div className="absolute right-1.5 bottom-1.5 flex space-x-1">
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className={`p-1.5 rounded transition-colors flex items-center justify-center ${input.trim() && !isLoading ? 'bg-[#0e639c] text-white hover:bg-[#1177bb]' : 'bg-transparent text-[#666] cursor-not-allowed'}`}
              >
                  <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <div className="text-center mt-2">
              <span className="text-[10px] text-[#858585]">Provider: {aiProvider === 'gemini' ? 'Gemini' : 'OpenRouter'} • Model: {aiModel}</span>
          </div>
        </div>
      )}
    </div>
  );
}
