import React, { useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { X, Play, Save } from 'lucide-react';
import { useStore } from '../store';

export default function EditorPanel() {
  const { openFiles, activeFile, setActiveFile, closeFile, updateFileContent, saveFile } = useStore();

  const fileInfo = openFiles.find(f => f.path === activeFile);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (activeFile) saveFile(activeFile);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeFile, saveFile]);

  // Determine language based on extension
  const getLanguage = (path: string) => {
    const ext = path.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'js':
      case 'jsx': return 'javascript';
      case 'ts':
      case 'tsx': return 'typescript';
      case 'html': return 'html';
      case 'css': return 'css';
      case 'json': return 'json';
      case 'md': return 'markdown';
      case 'py': return 'python';
      case 'rs': return 'rust';
      case 'go': return 'go';
      case 'java': return 'java';
      case 'c': return 'c';
      case 'cpp': return 'cpp';
      default: return 'plaintext';
    }
  };

  if (!fileInfo) {
    return (
      <div className="flex-1 flex flex-col h-full bg-[#1e1e1e] items-center justify-center">
         <div className="text-[#cccccc] text-2xl font-semibold opacity-20">Omnius OS v1</div>
      </div>
    );
  }

  const parts = activeFile?.split('/') || [];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#1e1e1e]">
      <div className="flex h-9 bg-[#2d2d2d] overflow-x-auto no-scrollbar shrink-0">
        {openFiles.map(file => (
            <div 
              key={file.path}
              onClick={() => setActiveFile(file.path)}
              className={`flex items-center px-3 cursor-pointer min-w-max border-r border-[#252526] ${activeFile === file.path ? 'bg-[#1e1e1e] border-t-2 border-t-[#007acc] text-white' : 'bg-[#2d2d2d] border-t-2 border-t-transparent text-[#969696] hover:bg-[#2b2d2e]'}`}
            >
              <span className={`text-[13px] mr-2 ${file.isDirty ? 'italic font-bold' : ''}`}>{file.name}</span>
              <div 
                className="hover:bg-[#333] rounded-md p-0.5 text-[#cccccc]"
                onClick={(e) => { e.stopPropagation(); closeFile(file.path); }}
              >
                {file.isDirty ? <div className="w-2 h-2 rounded-full bg-[#cccccc] m-1" /> : <X className="w-3.5 h-3.5" />}
              </div>
            </div>
        ))}

        <div className="flex-1 flex justify-end items-center pr-2 space-x-1">
            <div className="p-1 hover:bg-[#3c3c3c] rounded text-[#cccccc] cursor-pointer" title="Save (Cmd+S)" onClick={() => activeFile && saveFile(activeFile)}>
              <Save className="w-4 h-4" />
            </div>
            <div className="p-1 hover:bg-[#3c3c3c] rounded text-[#cccccc] cursor-pointer" title="Run">
              <Play className="w-4 h-4" />
            </div>
        </div>
      </div>
      
      {/* Breadcrumbs */}
      <div className="h-6 bg-[#1e1e1e] flex items-center px-4 text-[#969696] text-[12px] shadow-sm shrink-0 border-b border-[#2d2d2d]">
        <span className="hover:text-[#cccccc] cursor-pointer">workspace</span>
        {parts.map((part, i) => (
             <React.Fragment key={i}>
                <span className="mx-1">›</span>
                <span className="hover:text-[#cccccc] cursor-pointer">{part}</span>
             </React.Fragment>
        ))}
      </div>

      <div className="flex-1 min-h-0 relative">
        <Editor
          height="100%"
          language={getLanguage(fileInfo.path)}
          theme="vs-dark"
          value={fileInfo.content}
          onChange={(val) => val !== undefined && updateFileContent(fileInfo.path, val)}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
            wordWrap: 'on',
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            automaticLayout: true,
            padding: { top: 8 }
          }}
        />
      </div>
    </div>
  );
}
