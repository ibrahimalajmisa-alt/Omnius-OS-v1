import { AgentResponse } from '../core/AgentResponse';

export async function generateMigration(payload: any): Promise<AgentResponse> {
  return { success: true, filesChanged: [], patches: [], notes: 'Mocked migration generation' };
}
