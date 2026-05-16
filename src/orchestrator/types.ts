export type TaskStatus = 'pending' | 'assigned' | 'in_progress' | 'completed' | 'failed';

export interface Task {
  id: string;
  type: string;
  payload: any;
  assignedAgent?: string;
  status: TaskStatus;
}

export interface Agent {
  id: string;
  name: string;
  capabilities: string[];
}
