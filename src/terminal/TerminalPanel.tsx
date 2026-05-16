import React, { useState, useEffect, useRef } from 'react';
import { Terminal as TerminalIcon, Plus, Trash2, X, ChevronDown, SplitSquareVertical } from 'lucide-react';
import { useStore } from '../store';

export default function TerminalPanel() {
  const { terminals, activeTerminal, spawnTerminal, closeTerminal, setActiveTerminal, updateTerminalLogs, killTerminal } = useStore();
  const [input, setInput] = useState('');
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Poll for logs for all running terminals
    const interval = setInterval(() => {
      const { terminals } = useStore.getState();
      for (const term of terminals) {
        if (term.running) {
          fetch(`/api/terminal/logs?id=${term.id}&offset=${term.offset}`)
            .then(res => res.json())
            .then(data => {
              if (data.logs) {
                updateTerminalLogs(term.id, data.logs, data.nextOffset, data.running);
              } else if (data.running !== undefined && data.running !== term.running) {
                updateTerminalLogs(term.id, '', term.offset, data.running);
              }
            })
            .catch(console.error);
        }
      }
    }, 1000); // 1s polling

    return () => clearInterval(interval);
  }, []);

  const currentTerm = terminals.find(t => t.id === activeTerminal);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView();
  }, [currentTerm?.logs]);

  const handleCommand = async () => {
    if (!input.trim()) return;
    const { activeFile } = useStore.getState();
    let cwd = "";
    if (activeFile) {
      const parts = activeFile.split('/');
      if (parts.length > 1) {
        cwd = parts[0]; // Set project root as cwd
      }
    }
    await spawnTerminal(input, cwd);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] text-[#cccccc]">
      <div className="h-9 flex items-center justify-between px-4 border-b border-[#333] shrink-0">
        <div className="flex items-center space-x-6">
          <span className="text-[11px] font-semibold text-[#858585] hover:text-[#cccccc] py-2 cursor-pointer uppercase tracking-wider">Problems</span>
          <span className="text-[11px] font-semibold text-[#858585] hover:text-[#cccccc] py-2 cursor-pointer uppercase tracking-wider">Output</span>
          <span className="text-[11px] font-semibold border-b border-indigo-400 text-[#cccccc] py-2 cursor-pointer uppercase tracking-wider">Terminal</span>
          <span className="text-[11px] font-semibold text-[#858585] hover:text-[#cccccc] py-2 cursor-pointer uppercase tracking-wider">Ports</span>
        </div>
        <div className="flex items-center space-x-3 text-[#cccccc] h-full">
            {terminals.map(term => (
              <div 
                key={term.id}
                onClick={() => setActiveTerminal(term.id)}
                className={`flex items-center space-x-2 cursor-pointer hover:bg-[#333] px-2 py-1 rounded ${activeTerminal === term.id ? 'bg-[#333] text-white' : 'text-[#858585]'}`}
              >
                  <TerminalIcon className="w-3.5 h-3.5" />
                  <span className="text-[11px] max-w-[80px] truncate">{term.name}</span>
                  <X 
                    className="w-3.5 h-3.5 hover:bg-[#444] rounded" 
                    onClick={(e) => { e.stopPropagation(); closeTerminal(term.id); }}
                  />
              </div>
            ))}
            <div className="w-[1px] h-4 bg-[#444]"></div>
            <div className="flex space-x-2">
                <Plus className="w-4 h-4 hover:text-white cursor-pointer" onClick={() => {
                  const { activeFile } = useStore.getState();
                  let cwd = "";
                  if (activeFile) {
                    const parts = activeFile.split('/');
                    if (parts.length > 1) cwd = parts[0];
                  }
                  spawnTerminal('bash', cwd);
                }} />
                {currentTerm && <Trash2 className="w-4 h-4 hover:text-white cursor-pointer" onClick={() => killTerminal(currentTerm.id)} />}
            </div>
        </div>
      </div>
      
      <div className="flex-1 p-3 font-mono text-[13px] overflow-y-auto text-[#cccccc]">
        {currentTerm ? (
          <div>
            <div className="mb-2">
                <span className="text-green-400 font-bold">omnius@desktop</span>
                <span className="text-white">:</span>
                <span className="text-blue-400 font-bold">{currentTerm.cwd}</span>
                <span className="text-white">$</span> {currentTerm.name}
            </div>
            <pre className="whitespace-pre-wrap word-break-all text-[12px] text-[#ce9178] font-mono leading-relaxed mt-2">{currentTerm.logs}</pre>
            
            <div ref={logsEndRef} />
            
            {!currentTerm.running && (
              <div className="mt-4 text-xs text-[#858585] italic">Process finished. You can close this terminal.</div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-start h-full">
             <div className="text-[#858585] mb-4">No active terminal session.</div>
             <div className="flex items-center w-full max-w-lg">
                <span className="text-green-400 font-bold mr-1">omnius@desktop</span>
                <span className="text-white mr-1">:</span>
                <span className="text-blue-400 font-bold mr-1">
                  {useStore.getState().activeFile ? useStore.getState().activeFile?.split('/')[0] : '~'}
                </span>
                <span className="text-white mr-2">$</span>
                <input 
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleCommand();
                  }}
                  className="bg-transparent border-none outline-none flex-1 text-[#cccccc]"
                  placeholder="npm run dev..."
                  autoFocus
                />
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
