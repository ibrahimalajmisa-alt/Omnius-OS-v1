export interface FileItem {
  name: string;
  isDirectory: boolean;
  path: string;
}

export const fsApi = {
  readAll: async (): Promise<FileItem[]> => {
    const res = await fetch('/api/files');
    return await res.json();
  },
  readFile: async (path: string): Promise<string> => {
    const res = await fetch(`/api/files/content?path=${encodeURIComponent(path)}`);
    const data = await res.json();
    return data.content;
  },
  writeFile: async (path: string, content: string): Promise<void> => {
    await fetch('/api/files', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path, content })
    });
  },
  create: async (path: string, isDirectory: boolean, content: string = ''): Promise<void> => {
    await fetch('/api/files', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path, isDirectory, content })
    });
  },
  delete: async (path: string): Promise<void> => {
    await fetch('/api/files', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path })
    });
  }
};
