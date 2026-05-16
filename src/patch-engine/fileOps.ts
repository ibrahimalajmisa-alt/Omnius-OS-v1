import { fsApi } from '../lib/fs';

export class FileOps {
  static async read(path: string): Promise<string | null> {
    try {
      const content = await fsApi.readFile(path);
      return content;
    } catch {
      return null;
    }
  }
  
  static async write(path: string, content: string) {
    await fsApi.writeFile(path, content);
  }
  
  static async delete(path: string) {
    await fsApi.delete(path);
  }
}
