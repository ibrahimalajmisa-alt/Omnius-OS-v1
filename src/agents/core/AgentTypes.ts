import { Task } from '../../orchestrator/types';
import { AgentResponse } from './AgentResponse';

export interface IAgent {
  id: string;
  name: string;
  role: string;
  capabilities: string[];
  
  initialize(): Promise<void>;
  executeTask(task: Task): Promise<AgentResponse>;
  shutdown(): Promise<void>;
}
