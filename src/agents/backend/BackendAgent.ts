import { BaseAgent } from '../core/BaseAgent';
import { AgentResponse, Patch } from '../core/AgentResponse';
import { Task } from '../../orchestrator/types';
import { generateRoute } from './routeGenerator';
import { generateAuth } from './authGenerator';
import { generateService } from './serviceGenerator';

export class BackendAgent extends BaseAgent {
  constructor() {
    super(
      'backend-agent-1',
      'BackendAgent',
      'Backend Engineer',
      ['create endpoint', 'generate auth module', 'create CRUD API', 'edit backend logic']
    );
  }

  async executeTask(task: Task): Promise<AgentResponse> {
    try {
      switch (task.type) {
        case 'create endpoint':
          return await generateRoute(task.payload);
        case 'generate auth module':
          return await generateAuth(task.payload);
        case 'create CRUD API':
          return await generateService(task.payload);
        case 'edit backend logic':
          return this.createSuccessResponse([], [], 'Not implemented yet');
        default:
          return this.createErrorResponse(new Error(`Unsupported task type: ${task.type}`), 'Task type not recognized by BackendAgent.');
      }
    } catch (error) {
      return this.createErrorResponse(error, 'An error occurred during task execution.');
    }
  }
}
