import { AgentResponse, Patch } from '../core/AgentResponse';

export async function generateRoute(payload: any): Promise<AgentResponse> {
  const { name, path, method } = payload;
  const targetPath = `src/backend/routes/${name}Routes.ts`;
  
  const content = `import { Router } from 'express';\n\nconst router = Router();\n\nrouter.${method || 'get'}('${path || '/'}', (req, res) => {\n  res.json({ message: '${name} route' });\n});\n\nexport default router;\n`;
  
  const patch: Patch = { action: 'write', path: targetPath, content };
  return { success: true, filesChanged: [targetPath], patches: [patch], notes: `Generated route ${name} at ${targetPath}` };
}
