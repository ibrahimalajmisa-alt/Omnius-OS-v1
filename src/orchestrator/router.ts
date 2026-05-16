import { AgentRegistry } from './registry';
import { Task, Agent } from './types';

export class Router {
  constructor(private registry: AgentRegistry) {}

  route(task: Task): Agent | undefined {
    const agents = this.registry.findAgentsByCapability(task.type);
    if (agents.length > 0) {
      // Basic routing: pick the first available agent
      return agents[0];
    }
    return undefined;
  }
}
