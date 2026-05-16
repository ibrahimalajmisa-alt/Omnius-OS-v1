import { AgentResponse, Patch } from '../core/AgentResponse';

export async function generateSchema(payload: any): Promise<AgentResponse> {
  const targetPath = `prisma/schema.prisma`;
  
  const content = `generator client {\n  provider = "prisma-client-js"\n}\n\ndatasource db {\n  provider = "postgresql"\n  url      = env("DATABASE_URL")\n}\n\nmodel User {\n  id        String   @id @default(uuid())\n  email     String   @unique\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n}\n`;
  
  const patch: Patch = { action: 'write', path: targetPath, content };
  return { success: true, filesChanged: [targetPath], patches: [patch], notes: `Generated basic Prisma schema` };
}
