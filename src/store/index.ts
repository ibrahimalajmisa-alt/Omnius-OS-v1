import { create } from 'zustand';
import { fsApi, FileItem } from '../lib/fs';
import { brainApi, BrainState } from '../lib/brain';

interface OpenFile {
  path: string;
  name: string;
  content: string;
  isDirty: boolean;
}

export interface TerminalSession {
  id: string;
  name: string;
  cwd: string;
  logs: string;
  offset: number;
  running: boolean;
}

interface AppState {
  files: FileItem[];
  expandedFolders: Set<string>;
  
  openFiles: OpenFile[];
  activeFile: string | null;

  isChatOpen: boolean;
  toggleChat: () => void;

  aiProvider: 'gemini' | 'openrouter';
  aiModel: string;
  aiApiKey: string;
  setAiSettings: (provider: 'gemini' | 'openrouter', model: string, apiKey: string) => void;

  terminals: TerminalSession[];
  activeTerminal: string | null;
  spawnTerminal: (command: string, cwd?: string) => Promise<void>;
  killTerminal: (id: string) => Promise<void>;
  closeTerminal: (id: string) => void;
  setActiveTerminal: (id: string) => void;
  updateTerminalLogs: (id: string, newLogs: string, nextOffset: number, running: boolean) => void;

  initBrain: () => Promise<void>;
  refreshFiles: () => Promise<void>;
  toggleFolder: (path: string) => void;
  expandFolder: (path: string) => void;
  
  openFile: (path: string) => Promise<void>;
  closeFile: (path: string) => void;
  setActiveFile: (path: string) => void;
  updateFileContent: (path: string, content: string) => void;
  saveFile: (path: string) => Promise<void>;
  
  createProject: (name: string) => Promise<void>;
  createFileEntry: (path: string, isDirectory: boolean) => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  files: [],
  expandedFolders: new Set(['']),
  openFiles: [],
  activeFile: null,
  isChatOpen: false,

  aiProvider: 'gemini',
  aiModel: 'gemini-2.5-flash',
  aiApiKey: '',

  terminals: [],
  activeTerminal: null,

  spawnTerminal: async (command, cwd) => {
    try {
      const res = await fetch('/api/terminal/spawn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command, cwd })
      });
      const data = await res.json();
      if (data.id) {
        const newTerm = {
          id: data.id,
          name: command.split(' ')[0],
          cwd: cwd || '~',
          logs: '',
          offset: 0,
          running: true
        };
        set({
          terminals: [...get().terminals, newTerm],
          activeTerminal: data.id
        });
      }
    } catch (e) {
      console.error(e);
    }
  },

  killTerminal: async (id) => {
    await fetch('/api/terminal/kill', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
  },

  closeTerminal: (id) => {
    const { terminals, activeTerminal } = get();
    get().killTerminal(id);
    const newTerms = terminals.filter(t => t.id !== id);
    set({
      terminals: newTerms,
      activeTerminal: activeTerminal === id ? (newTerms.length > 0 ? newTerms[newTerms.length - 1].id : null) : activeTerminal
    });
  },

  setActiveTerminal: (id) => {
    set({ activeTerminal: id });
  },

  updateTerminalLogs: (id, newLogs, nextOffset, running) => {
    set({
      terminals: get().terminals.map(t => t.id === id ? { 
        ...t, 
        logs: t.logs + newLogs, 
        offset: nextOffset,
        running 
      } : t)
    });
  },

  setAiSettings: (provider, model, apiKey) => {
    set({ aiProvider: provider, aiModel: model, aiApiKey: apiKey });
    localStorage.setItem('omnius_ai_settings', JSON.stringify({ provider, model, apiKey }));
  },

  toggleChat: () => set({ isChatOpen: !get().isChatOpen }),

  initBrain: async () => {
    try {
      const savedSettings = localStorage.getItem('omnius_ai_settings');
      if (savedSettings) {
        const { provider, model, apiKey } = JSON.parse(savedSettings);
        set({ 
          aiProvider: provider || 'gemini', 
          aiModel: model || 'gemini-2.5-flash', 
          aiApiKey: apiKey || '' 
        });
      }
    } catch(e) {}

    const brain = await brainApi.loadBrain();
    const openFiles: OpenFile[] = [];
    
    // Load previously open files
    if (brain?.lastState?.openFiles && Array.isArray(brain.lastState.openFiles)) {
      for (const path of brain.lastState.openFiles) {
        try {
          const content = await fsApi.readFile(path);
          const name = path.split('/').pop() || path;
          openFiles.push({ path, name, content, isDirty: false });
        } catch (e) {
          // file might have been deleted, ignore
        }
      }
    }

    set({ openFiles, activeFile: brain?.lastState?.activeFile || null });
  },

  refreshFiles: async () => {
    const files = await fsApi.readAll();
    set({ files });
  },

  toggleFolder: (path) => {
    const expanded = new Set(get().expandedFolders);
    if (expanded.has(path)) expanded.delete(path);
    else expanded.add(path);
    set({ expandedFolders: expanded });
  },
  
  expandFolder: (path) => {
    const expanded = new Set(get().expandedFolders);
    expanded.add(path);
    set({ expandedFolders: expanded });
  },

  openFile: async (path) => {
    const { openFiles } = get();
    const existing = openFiles.find(f => f.path === path);
    if (existing) {
      set({ activeFile: path });
      await brainApi.updateBrain({
        lastState: {
          activeFile: path,
          openFiles: get().openFiles.map(f => f.path)
        }
      });
      return;
    }
    
    const content = await fsApi.readFile(path);
    const name = path.split('/').pop() || path;
    
    const newFiles = [...openFiles, { path, name, content, isDirty: false }];
    set({ 
      openFiles: newFiles,
      activeFile: path 
    });

    await brainApi.updateBrain({
      lastState: {
        activeFile: path,
        openFiles: newFiles.map(f => f.path)
      }
    });
  },

  closeFile: (path) => {
    const { openFiles, activeFile } = get();
    const newFiles = openFiles.filter(f => f.path !== path);
    const newActiveFile = activeFile === path ? (newFiles.length > 0 ? newFiles[newFiles.length - 1].path : null) : activeFile;
    set({
      openFiles: newFiles,
      activeFile: newActiveFile
    });

    brainApi.updateBrain({
      lastState: {
        activeFile: newActiveFile,
        openFiles: newFiles.map(f => f.path)
      }
    });
  },

  setActiveFile: (path) => {
    set({ activeFile: path });
    brainApi.updateBrain({
      lastState: {
        activeFile: path,
        openFiles: get().openFiles.map(f => f.path)
      }
    });
  },

  updateFileContent: (path, content) => {
    const { openFiles } = get();
    set({
      openFiles: openFiles.map(f => f.path === path ? { ...f, content, isDirty: true } : f)
    });
  },

  saveFile: async (path) => {
    const { openFiles } = get();
    const file = openFiles.find(f => f.path === path);
    if (file && file.isDirty) {
      await fsApi.writeFile(path, file.content);
      set({
        openFiles: openFiles.map(f => f.path === path ? { ...f, isDirty: false } : f)
      });

      const brain = await brainApi.loadBrain();
      const history = [...brain.history, {
        timestamp: Date.now(),
        path: path,
        content: file.content
      }];
      await brainApi.updateBrain({ history });
    }
  },

  createProject: async (name) => {
    await fsApi.create(name, true);
    await fsApi.create(`${name}/package.json`, false, `{\n  "name": "${name}",\n  "version": "1.0.0"\n}`);
    await fsApi.create(`${name}/index.js`, false, `console.log("Welcome to ${name}");`);
    
    const brain = await brainApi.loadBrain();
    if (!brain.projects.includes(name)) {
      await brainApi.updateBrain({ projects: [...brain.projects, name] });
    }

    await get().refreshFiles();
    get().expandFolder(name);
    await get().openFile(`${name}/index.js`);
  },

  createFileEntry: async (path, isDirectory) => {
    await fsApi.create(path, isDirectory);
    await get().refreshFiles();
    if (!isDirectory) {
      await get().openFile(path);
    }
  }
}));
