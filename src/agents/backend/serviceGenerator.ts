import { AgentResponse, Patch } from '../core/AgentResponse';

export async function generateService(payload: any): Promise<AgentResponse> {
  const { entity } = payload;
  const targetPath = `src/backend/services/${entity}Service.ts`;
  
  const content = `export class ${entity}Service {\n  async getAll() { return []; }\n  async getById(id: string) { return null; }\n  async create(data: any) { return data; }\n  async update(id: string, data: any) { return data; }\n  async delete(id: string) { return true; }\n}\n`;
  
  const patch: Patch = { action: 'write', path: targetPath, content };
  return { success: true, filesChanged: [targetPath], patches: [patch], notes: `Generated CRUD service for ${entity}` };
}
