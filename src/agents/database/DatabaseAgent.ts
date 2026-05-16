import { BaseAgent } from '../core/BaseAgent';
import { AgentResponse, Patch } from '../core/AgentResponse';
import { Task } from '../../orchestrator/types';
import { generateSchema } from './schemaGenerator';
import { generateMigration } from './migrationGenerator';
import { manageRelations } from './relationManager';

export class DatabaseAgent extends BaseAgent {
  constructor() {
    super(
      'database-agent-1',
      'DatabaseAgent',
      'Database Administrator',
      ['create table', 'add relation', 'generate SaaS schema', 'edit schema']
    );
  }

  async executeTask(task: Task): Promise<AgentResponse> {
    try {
      switch (task.type) {
        case 'create table':
        case 'generate SaaS schema':
        case 'edit schema':
          return await generateSchema(task.payload);
        case 'add relation':
          return await manageRelations(task.payload);
        default:
          return this.createErrorResponse(new Error(`Unsupported task type: ${task.type}`));
      }
    } catch (error) {
      return this.createErrorResponse(error, 'Error in DatabaseAgent');
    }
  }
}
