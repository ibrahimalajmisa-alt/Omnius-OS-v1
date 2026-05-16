import { ProjectBrainStore } from './types';

let memoryState: ProjectBrainStore = {
  projectId: 'omnius-v1',
  decisions: [],
  bugs: [],
  timeline: [],
  agentActions: [],
  summaries: []
};

// In a real application, this might map to SQLite or file storage
export class Storage {
  static save(state: ProjectBrainStore) {
    memoryState = { ...state };
    try {
      localStorage.setItem('omnius_brain_storage', JSON.stringify(memoryState));
    } catch {}
  }
  
  static load(): ProjectBrainStore {
    try {
      const data = localStorage.getItem('omnius_brain_storage');
      if (data) memoryState = JSON.parse(data);
    } catch {}
    return memoryState;
  }
}
