import { Storage } from './storage';

export class MemoryManager {
  rememberDecision(context: string, decision: string) {
    const state = Storage.load();
    state.decisions.push({ id: crypto.randomUUID(), timestamp: Date.now(), context, decision });
    Storage.save(state);
  }

  rememberBug(description: string) {
    const state = Storage.load();
    state.bugs.push({ id: crypto.randomUUID(), timestamp: Date.now(), description, status: 'open' });
    Storage.save(state);
  }
}
