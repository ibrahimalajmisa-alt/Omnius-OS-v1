import { Orchestrator } from '../orchestrator/orchestrator';
import { assembleContext } from './contextManager';
import { buildPrompt } from './promptBuilder';
import { brain } from '../project-brain/brain';

export class AIRouter {
  constructor(private orchestrator: Orchestrator) {}

  async handleUserRequest(message: string) {
    // 1. Get context
    const context = assembleContext(message);
    
    // 2. Identify intent (simulated for system design)
    const taskType = message.toLowerCase().includes('backend') ? 'create endpoint' : 'create component';
    
    // 3. Orchestrate task
    const task = this.orchestrator.createTask(taskType, { 
      instructions: message, 
      context,
      prompt: buildPrompt(message, context)
    });
    
    // 4. Execute via Orchestrator queue logic pattern
    this.orchestrator.assignTask(task.id);
    this.orchestrator.executeTask(task.id);
    
    // 5. Update Brain
    brain.timeline.updateTimeline(`AI handled User Request: ${message.substring(0, 30)}...`);
    
    return { success: true, taskId: task.id };
  }
}
