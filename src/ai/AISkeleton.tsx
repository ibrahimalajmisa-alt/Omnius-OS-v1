import { Bot, Send, User, MessageSquareCode } from 'lucide-react';

export default function AISkeleton() {
  return (
    <div className="flex-1 flex flex-col bg-[#252526] h-full">
      <div className="h-9 flex items-center px-4 border-b border-[#333] shrink-0 justify-between">
        <div className="flex items-center">
            <span className="text-[11px] font-semibold text-[#cccccc] uppercase tracking-wider">Omnius Assistant</span>
        </div>
        <MessageSquareCode className="w-4 h-4 text-[#cccccc]" />
      </div>
      
      <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-6 no-scrollbar">
        {/* Welcome Message */}
        <div className="flex flex-col items-start w-full">
          <div className="flex items-center mb-1">
            <Bot className="w-4 h-4 mr-2 text-indigo-400" />
            <span className="text-xs text-[#cccccc] font-medium">Omnius AI</span>
          </div>
          <div className="text-[#cccccc] text-[13px] leading-relaxed pl-6">
            <p>Welcome to Omnius OS v1.</p>
            <p className="mt-2 text-[#969696]">I can help you build your software. Ask me to quickly scaffold files, write functions, or explain code. I have full access to your workspace context.</p>
          </div>
        </div>

        {/* User Prompt Example */}
        <div className="flex flex-col items-start w-full mt-2">
          <div className="flex items-center mb-1">
             <User className="w-4 h-4 mr-2 text-gray-400" />
            <span className="text-xs text-[#cccccc] font-medium">You</span>
          </div>
          <div className="text-[#cccccc] text-[13px] leading-relaxed w-full pl-6">
             <div className="bg-[#3c3c3c] p-2.5 rounded-md border border-[#444]">
                Create a standard React app layout mimicking VS Code. Including ActivityBar, Sidebar, Editor, and Terminal.
             </div>
          </div>
        </div>
        
        {/* AI Typing / Action block Example */}
        <div className="flex flex-col items-start w-full mt-2">
          <div className="flex items-center mb-1">
            <Bot className="w-4 h-4 mr-2 text-indigo-400" />
            <span className="text-xs text-[#cccccc] font-medium">Omnius AI</span>
          </div>
          <div className="text-[#cccccc] text-[13px] leading-relaxed w-full pl-6">
             <p className="mb-3">I will create the necessary components for your layout. Let's start with the <code className="bg-[#333] text-[#ce9178] px-1 py-0.5 rounded text-[12px]">Layout.tsx</code> and the <code className="bg-[#333] text-[#ce9178] px-1 py-0.5 rounded text-[12px]">Sidebar.tsx</code> UI elements.</p>
             
             <div className="border border-[#333] rounded-md overflow-hidden bg-[#1e1e1e]">
                <div className="bg-[#2d2d2d] text-[#cccccc] px-3 py-1.5 text-xs flex justify-between border-b border-[#333] items-center">
                    <span>src/ui/Sidebar.tsx</span>
                    <div className="flex space-x-2 border border-[#444] rounded bg-[#333] overflow-hidden">
                        <button className="px-2 py-0.5 text-[11px] hover:bg-[#444]">Apply</button>
                        <div className="w-[1px] bg-[#444]"></div>
                        <button className="px-2 py-0.5 text-[11px] hover:bg-[#444]">Copy</button>
                    </div>
                </div>
                <div className="p-3 text-[#cccccc] font-mono text-[12px] whitespace-pre overflow-x-auto text-blue-300">
// AI generating code...
import React from 'react';

export default function Sidebar() {'{'}
  return (
    &lt;div className="w-64 bg-[#252526]"&gt;
      // ...
    &lt;/div&gt;
  );
{'}'}
                </div>
             </div>
          </div>
        </div>
      </div>

      <div className="p-4 pt-2 border-t border-[#333] shrink-0 bg-[#252526]">
        <div className="relative flex shadow-sm rounded-md border border-[#3c3c3c] bg-[#3c3c3c] focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
          <textarea 
            placeholder="Ask AI to write or modify code..." 
            className="w-full bg-transparent text-[#cccccc] py-2.5 pl-3 pr-10 text-[13px] focus:outline-none resize-none no-scrollbar placeholder:text-[#858585]"
            rows={2}
          ></textarea>
          <div className="absolute right-1.5 bottom-1.5 flex space-x-1">
            <button className="p-1.5 bg-[#0e639c] text-white rounded hover:bg-[#1177bb] transition-colors flex items-center justify-center">
                <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="text-center mt-2">
            <span className="text-[10px] text-[#858585]">Model: Gemini 2.5 Flash • Context: App.tsx</span>
        </div>
      </div>
    </div>
  );
}
