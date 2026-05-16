import { ChevronRight, ChevronDown, File, Folder, Search, FolderPlus, FilePlus, Plus } from 'lucide-react';
import { useStore } from '../store';
import { useEffect, useState } from 'react';

export default function Sidebar() {
  const { files, initBrain, refreshFiles, expandedFolders, toggleFolder, openFile, createFileEntry, createProject } = useStore();
  const [newItemPath, setNewItemPath] = useState<{ path: string, isDirectory: boolean } | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [isCreatingProject, setIsCreatingProject] = useState(false);

  useEffect(() => {
    initBrain().then(() => refreshFiles());
  }, []);

  const handleCreate = async () => {
    if (!newItemName) {
      setNewItemPath(null);
      setIsCreatingProject(false);
      return;
    }
    if (isCreatingProject) {
      await createProject(newItemName);
      setIsCreatingProject(false);
    } else if (newItemPath) {
      const fullPath = newItemPath.path ? `${newItemPath.path}/${newItemName}` : newItemName;
      await createFileEntry(fullPath, newItemPath.isDirectory);
    }
    setNewItemPath(null);
    setNewItemName('');
  };

  const renderFiles = (parentPath: string = '', level: number = 0) => {
    const currentFiles = files.filter(f => {
      const parts = f.path.split('/');
      if (parentPath === '') return parts.length === 1;
      const parentParts = parentPath.split('/');
      return f.path.startsWith(parentPath + '/') && parts.length === parentParts.length + 1;
    });

    return currentFiles.map(file => {
      const isExpanded = expandedFolders.has(file.path);

      return (
        <div key={file.path}>
          <div 
            className="py-1 flex items-center hover:bg-[#2a2d2e] cursor-pointer text-[13px] group"
            style={{ paddingLeft: `${level * 12 + 8}px` }}
            onClick={() => file.isDirectory ? toggleFolder(file.path) : openFile(file.path)}
          >
            {file.isDirectory ? (
              isExpanded ? <ChevronDown className="w-4 h-4 mr-0.5 text-[#ccc]" /> : <ChevronRight className="w-4 h-4 mr-0.5 text-[#ccc]" />
            ) : (
              <span className="w-4 h-4 mr-0.5" />
            )}
            
            {file.isDirectory ? (
              <Folder className="w-4 h-4 mr-1.5 text-[#dcb67a]" />
            ) : (
              <File className="w-4 h-4 mr-1.5 text-[#519aba]" />
            )}
            <span className="flex-1 truncate">{file.name}</span>
            
            {file.isDirectory && (
               <div className="hidden group-hover:flex items-center space-x-1 mr-2 text-[#cccccc] opacity-70">
                  <FilePlus className="w-3.5 h-3.5 hover:opacity-100" onClick={(e) => { e.stopPropagation(); setNewItemPath({ path: file.path, isDirectory: false }); setIsCreatingProject(false); }} />
                  <FolderPlus className="w-3.5 h-3.5 hover:opacity-100" onClick={(e) => { e.stopPropagation(); setNewItemPath({ path: file.path, isDirectory: true }); setIsCreatingProject(false); }} />
               </div>
            )}
          </div>
          
          {file.isDirectory && isExpanded && renderFiles(file.path, level + 1)}
          
          {newItemPath?.path === file.path && (
               <div className="flex items-center py-1" style={{ paddingLeft: `${(level + 1) * 12 + 28}px` }}>
                  {newItemPath.isDirectory ? <Folder className="w-4 h-4 mr-1.5 text-[#dcb67a]" /> : <File className="w-4 h-4 mr-1.5 text-[#519aba]" />}
                  <input
                    autoFocus
                    className="bg-[#3c3c3c] text-[#cccccc] text-[13px] outline-none px-1 py-0.5 border border-[#007acc] w-[140px]"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCreate();
                      if (e.key === 'Escape') { setNewItemPath(null); setIsCreatingProject(false); }
                    }}
                    onBlur={() => { setNewItemPath(null); setIsCreatingProject(false); }}
                  />
               </div>
          )}
        </div>
      );
    });
  };

  return (
    <div className="w-64 bg-[#252526] border-r border-[#333] flex flex-col h-full text-[#cccccc] shrink-0 select-none">
      <div className="flex items-center justify-between px-4 h-10 shrink-0">
        <span className="text-[11px] font-semibold text-[#cccccc] uppercase tracking-wider">Explorer</span>
        <div className="flex items-center space-x-2">
            <div title="New Project"><Plus className="w-3.5 h-3.5 text-[#999] hover:text-white cursor-pointer" onClick={() => { setIsCreatingProject(true); setNewItemPath({ path: '', isDirectory: true }); }} /></div>
            <div title="New File"><FilePlus className="w-3.5 h-3.5 text-[#999] hover:text-white cursor-pointer" onClick={() => { setIsCreatingProject(false); setNewItemPath({ path: '', isDirectory: false }); }} /></div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto overflow-x-hidden py-2">
        <div className="px-2 py-1 mb-2 flex items-center hover:bg-[#2a2d2e] cursor-pointer text-sm font-semibold">
          <ChevronDown className="w-4 h-4 mr-0.5" />
          <span className="uppercase text-[11px] tracking-wide font-bold">WORKSPACE</span>
        </div>
        
        {isCreatingProject && newItemPath?.path === '' && (
           <div className="flex items-center py-1 pl-6">
              <Folder className="w-4 h-4 mr-1.5 text-[#dcb67a]" />
              <input
                autoFocus
                placeholder="Project Name..."
                className="bg-[#3c3c3c] text-[#cccccc] text-[13px] outline-none px-1 py-0.5 border border-[#007acc] w-[140px]"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreate();
                  if (e.key === 'Escape') { setIsCreatingProject(false); setNewItemPath(null); }
                }}
                onBlur={() => { setIsCreatingProject(false); setNewItemPath(null); }}
              />
           </div>
        )}
        
        {!isCreatingProject && newItemPath?.path === '' && (
           <div className="flex items-center py-1 pl-6">
              {newItemPath.isDirectory ? <Folder className="w-4 h-4 mr-1.5 text-[#dcb67a]" /> : <File className="w-4 h-4 mr-1.5 text-[#519aba]" />}
              <input
                autoFocus
                placeholder="Name..."
                className="bg-[#3c3c3c] text-[#cccccc] text-[13px] outline-none px-1 py-0.5 border border-[#007acc] w-[140px]"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreate();
                  if (e.key === 'Escape') setNewItemPath(null);
                }}
                onBlur={() => setNewItemPath(null)}
              />
           </div>
        )}

        <div className="pl-2">
           {renderFiles()}
        </div>
        
        {files.length === 0 && !isCreatingProject && !newItemPath && (
            <div className="text-center p-4">
                <button onClick={() => { setIsCreatingProject(true); setNewItemPath({ path: '', isDirectory: true }); }} className="text-[12px] bg-[#0e639c] text-white px-3 py-1.5 rounded hover:bg-[#1177bb]">Create Project</button>
            </div>
        )}
      </div>
    </div>
  );
}
