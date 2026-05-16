import express from "express";
import path from "path";
import fs from "fs/promises";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json());

// Set up workspace directory inside the project root
const WORKSPACE_DIR = path.join(process.cwd(), "workspace");

async function ensureWorkspace() {
  try {
    await fs.mkdir(WORKSPACE_DIR, { recursive: true });
  } catch (err) {}
}
ensureWorkspace();

// Helper to sanitize paths safely
const getSafePath = (userPath: string) => {
  const safePath = path.normalize(userPath).replace(/^(\.\.[\/\\])+/, "");
  return path.join(WORKSPACE_DIR, safePath);
};

// Recursively fetch directories
async function readDirRecursive(dirPath: string, basePath: string = ''): Promise<any[]> {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  let result: any[] = [];
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.omnius_brain.json') continue;
    const relPath = basePath ? `${basePath}/${entry.name}` : entry.name;
    result.push({
      name: entry.name,
      isDirectory: entry.isDirectory(),
      path: relPath
    });
    if (entry.isDirectory()) {
      const subEntries = await readDirRecursive(path.join(dirPath, entry.name), relPath);
      result.push(...subEntries);
    }
  }
  return result;
}

// --- FS API ---
const BRAIN_PATH = path.join(WORKSPACE_DIR, ".omnius_brain.json");

app.get("/api/brain", async (req, res) => {
  try {
    const data = await fs.readFile(BRAIN_PATH, "utf-8");
    res.json(JSON.parse(data));
  } catch {
    res.json({ projects: [], history: [], lastState: {} });
  }
});

app.post("/api/brain", async (req, res) => {
  try {
    await fs.writeFile(BRAIN_PATH, JSON.stringify(req.body, null, 2));
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/files", async (req, res) => {
  try {
    try {
      await fs.stat(WORKSPACE_DIR);
    } catch {
      return res.json([]);
    }
    const files = await readDirRecursive(WORKSPACE_DIR);
    files.sort((a, b) => {
      if (a.isDirectory === b.isDirectory) return a.name.localeCompare(b.name);
      return a.isDirectory ? -1 : 1;
    });
    res.json(files);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/files/content", async (req, res) => {
  try {
    const reqPath = req.query.path as string;
    if (!reqPath) return res.status(400).json({ error: "Path required" });
    const targetPath = getSafePath(reqPath);
    const content = await fs.readFile(targetPath, "utf-8");
    res.json({ content });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/files", async (req, res) => {
  try {
    const { path: reqPath, content, isDirectory } = req.body;
    if (!reqPath) return res.status(400).json({ error: "Path required" });
    
    const targetPath = getSafePath(reqPath);
    
    if (isDirectory) {
      await fs.mkdir(targetPath, { recursive: true });
    } else {
      await fs.mkdir(path.dirname(targetPath), { recursive: true });
      await fs.writeFile(targetPath, content || "");
    }
    
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/files", async (req, res) => {
  try {
    const { path: reqPath, content } = req.body;
    if (!reqPath) return res.status(400).json({ error: "Path required" });
    
    const targetPath = getSafePath(reqPath);
    await fs.writeFile(targetPath, content || "");
    
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/files", async (req, res) => {
  try {
    const { path: reqPath } = req.body;
    if (!reqPath) return res.status(400).json({ error: "Path required" });
    
    const targetPath = getSafePath(reqPath);
    await fs.rm(targetPath, { recursive: true, force: true });
    
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

import { GoogleGenAI } from "@google/genai";
import { spawn, ChildProcess } from "child_process";
import crypto from "crypto";

const terminals: Record<string, { process: ChildProcess, logs: string[] }> = {};

app.post("/api/terminal/spawn", (req, res) => {
  try {
    const { command, cwd } = req.body;
    if (!command) return res.status(400).json({ error: "Command required" });
    
    const id = crypto.randomUUID();
    const child = spawn(command, {
      cwd: getSafePath(cwd || ""),
      shell: true,
    });
    
    terminals[id] = { process: child, logs: [] };
    
    child.stdout?.on("data", (data) => {
      terminals[id].logs.push(data.toString());
    });
    
    child.stderr?.on("data", (data) => {
      terminals[id].logs.push(data.toString());
    });

    child.on("close", (code) => {
      terminals[id].logs.push(`\r\n[Process exited with code ${code}]\r\n`);
    });
    
    res.json({ id });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/terminal/logs", (req, res) => {
  const { id, offset } = req.query;
  const term = terminals[id as string];
  if (!term) return res.status(404).json({ error: "Terminal not found" });
  
  const startIndex = parseInt(offset as string) || 0;
  const newLogs = term.logs.slice(startIndex);
  
  res.json({ 
    logs: newLogs.join(""), 
    nextOffset: startIndex + newLogs.length, 
    running: term.process.exitCode === null 
  });
});

app.post("/api/terminal/kill", (req, res) => {
  const { id } = req.body;
  const term = terminals[id];
  if (term) {
    term.process.kill();
  }
  res.json({ success: true });
});

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "AIza...", // fallback or skip if missing in real env
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, contextFiles, provider, model, apiKey } = req.body;
    if (!message) return res.status(400).json({ error: "Message required" });

    let systemInstruction = `You are Omnius AI, an elite coding assistant integrated into the Omnius OS editor.
    
Available basic commands the user might use:
- "/explain": Explain the provided code context.
- "/fix": Suggest a fix for any errors or bugs.
- "/edit", "/create", "/delete", "/refactor": Commands to modify the codebase.

IMPORTANT INSTRUCTIONS FOR EDITING:
When you need to modify, create, or delete a file, you MUST output a JSON block with the language \`omnius-patch\`.
The JSON must be an array of action objects.

Action Types:
1. "write": Create or completely overwrite a file with new content.
2. "delete": Delete a file.

Example:
\`\`\`omnius-patch
[
  {
    "action": "write",
    "path": "src/utils.ts",
    "content": "export const add = (a, b) => a + b;\\n"
  },
  {
    "action": "delete",
    "path": "src/old.ts"
  }
]
\`\`\`

You must always output FULL file content when using the "write" action. Do not use partial patches or diffs in the JSON.
You must exclusively base your answers on the content of the CURRENTLY OPEN FILES. Do NOT assume the existence of other files unless explicitly mentioned by the user.
Explain your changes briefly before outputting the \`omnius-patch\` block.

Currently Open Files:
`;

    if (contextFiles && contextFiles.length > 0) {
      contextFiles.forEach((file: any) => {
        systemInstruction += `\n--- File: ${file.path} ---\n${file.content}\n---------------------\n`;
      });
    } else {
      systemInstruction += "No files are currently open.";
    }

    if (provider === 'openrouter') {
      if (!apiKey) throw new Error("OpenRouter API Key is required");
      
      const openRouterUrl = "https://openrouter.ai/api/v1/chat/completions";
      const orMessages = [
        { role: "system", content: systemInstruction },
        { role: "user", content: message }
      ];

      const orRes = await fetch(openRouterUrl, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: model || "deepseek/deepseek-chat",
          messages: orMessages,
          temperature: 0.2
        })
      });
      
      const orData = await orRes.json();
      if (!orRes.ok) throw new Error(orData.error?.message || "OpenRouter request failed");
      
      res.json({ response: orData.choices[0].message.content });
    } else {
      const response = await ai.models.generateContent({
        model: model || "gemini-2.5-flash",
        contents: message,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.2
        }
      });

      res.json({ response: response.text });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to generate AI response" });
  }
});

// Vite Middleware for Frontend
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Omnius OS Server running on http://localhost:${PORT}`);
  });
}

startServer();
