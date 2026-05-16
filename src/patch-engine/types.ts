export interface FilePatch {
  action: 'create' | 'update' | 'delete';
  path: string;
  content?: string;
}

export interface PatchHistory {
  id: string;
  timestamp: number;
  patches: FilePatch[];
  previousStates: Record<string, string | null>; // path -> content or null if it didn't exist
}
