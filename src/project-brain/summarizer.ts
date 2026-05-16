import { Storage } from './storage';

export class Summarizer {
  summarizeProject(summary: string) {
    const state = Storage.load();
    state.summaries.push({ id: crypto.randomUUID(), timestamp: Date.now(), summary });
    Storage.save(state);
  }
}
