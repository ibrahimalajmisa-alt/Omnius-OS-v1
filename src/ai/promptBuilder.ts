export function buildPrompt(taskDesc: string, context: any) {
  return `You are Omnius AI. Task: ${taskDesc}\nContext: ${JSON.stringify(context, null, 2)}\nExecute the request directly or orchestrate sub-agents.`;
}
