import { MemoryManager } from './memory';
import { TimelineManager } from './timeline';
import { Summarizer } from './summarizer';
import { Storage } from './storage';

export class ProjectBrain {
  public memory: MemoryManager = new MemoryManager();
  public timeline: TimelineManager = new TimelineManager();
  public summarizer: Summarizer = new Summarizer();

  getRelevantContext() {
    const state = Storage.load();
    return {
      recentDecisions: state.decisions.slice(-5),
      openBugs: state.bugs.filter(b => b.status === 'open'),
      lastSummary: state.summaries.length ? state.summaries[state.summaries.length - 1] : null
    };
  }
}

export const brain = new ProjectBrain();
