export interface Patch {
  action: 'write' | 'delete';
  path: string;
  content?: string;
}

export interface AgentResponse {
  success: boolean;
  filesChanged: string[];
  patches: Patch[];
  notes?: string;
  error?: any;
}
