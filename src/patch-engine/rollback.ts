import { PatchHistory } from './types';
import { FileOps } from './fileOps';

export const rollbackStore = {
  history: [] as PatchHistory[],
  saveHistory(ph: PatchHistory) {
    this.history.push(ph);
  },
  async rollback(id: string) {
    const entry = this.history.find(h => h.id === id);
    if (!entry) throw new Error('History entry not found');

    for (const [path, content] of Object.entries(entry.previousStates)) {
      if (content === null) {
        await FileOps.delete(path); // it didn't exist
      } else {
        await FileOps.write(path, content as string); // restore content
      }
    }
  }
};
