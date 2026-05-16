export interface EditHistoryEntry {
  timestamp: number;
  path: string;
  content: string;
}

export interface BrainState {
  projects: string[];
  history: EditHistoryEntry[];
  lastState: {
    activeFile: string | null;
    openFiles: string[];
  };
}

const defaultState: BrainState = {
  projects: [],
  history: [],
  lastState: {
    activeFile: null,
    openFiles: []
  }
};

export const brainApi = {
  loadBrain: async (): Promise<BrainState> => {
    try {
      const res = await fetch('/api/brain');
      const data = await res.json();
      return { 
        ...defaultState, 
        ...data,
        lastState: {
          ...defaultState.lastState,
          ...(data.lastState || {})
        }
      };
    } catch (e) {
      return defaultState;
    }
  },
  saveBrain: async (state: BrainState): Promise<void> => {
    await fetch('/api/brain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state)
    });
  },
  updateBrain: async (updates: Partial<BrainState>): Promise<BrainState> => {
    const current = await brainApi.loadBrain();
    const newState = { 
      ...current, 
      ...updates,
      lastState: {
        ...current.lastState,
        ...(updates.lastState || {})
      }
    };
    await brainApi.saveBrain(newState);
    return newState;
  }
};
