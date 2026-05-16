import { Task } from '../../orchestrator/types';
import { IAgent } from './AgentTypes';
import { AgentResponse, Patch } from './AgentResponse';

export abstract class BaseAgent implements IAgent {
  public id: string;
  public name: string;
  public role: string;
  public capabilities: string[];

  constructor(id: string, name: string, role: string, capabilities: string[] = []) {
    this.id = id;
    this.name = name;
    this.role = role;
    this.capabilities = capabilities;
  }

  /**
   * Lifecycle hook: Called before the agent starts receiving tasks
   */
  async initialize(): Promise<void> {
    // Default implementation, can be overridden by specific agents
  }

  /**
   * Lifecycle hook: Called when the agent is being decommissioned
   */
  async shutdown(): Promise<void> {
    // Default implementation, can be overridden by specific agents
  }

  /**
   * Main task execution logic. Must be implemented by specific agents.
   */
  abstract executeTask(task: Task): Promise<AgentResponse>;

  /**
   * Helper helper to generate a successful response
   */
  protected createSuccessResponse(filesChanged: string[], patches: Patch[], notes?: string): AgentResponse {
    return {
      success: true,
      filesChanged,
      patches,
      notes
    };
  }

  /**
   * Helper to generate a standardized error response
   */
  protected createErrorResponse(error: any, notes?: string): AgentResponse {
    return {
      success: false,
      filesChanged: [],
      patches: [],
      notes,
      error
    };
  }
}
