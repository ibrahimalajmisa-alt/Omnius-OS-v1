export interface ProjectDecision { id: string; timestamp: number; context: string; decision: string; }
export interface ProjectBug { id: string; timestamp: number; description: string; resolution?: string; status: 'open' | 'resolved'; }
export interface ProjectTimelineEvent { id: string; timestamp: number; event: string; }
export interface AgentAction { id: string; timestamp: number; agentId: string; taskType: string; success: boolean; }
export interface ProjectSummary { id: string; timestamp: number; summary: string; }

export interface ProjectBrainStore {
  projectId: string;
  decisions: ProjectDecision[];
  bugs: ProjectBug[];
  timeline: ProjectTimelineEvent[];
  agentActions: AgentAction[];
  summaries: ProjectSummary[];
}
