import { Storage } from './storage';

export class TimelineManager {
  updateTimeline(event: string) {
    const state = Storage.load();
    state.timeline.push({ id: crypto.randomUUID(), timestamp: Date.now(), event });
    Storage.save(state);
  }
  
  trackAgentAction(agentId: string, taskType: string, success: boolean) {
    const state = Storage.load();
    state.agentActions.push({ id: crypto.randomUUID(), timestamp: Date.now(), agentId, taskType, success });
    Storage.save(state);
  }
}
