import { FilePatch } from './types';
import { FileOps } from './fileOps';
import { rollbackStore } from './rollback';

export async function applyPatches(patches: FilePatch[]): Promise<string> {
  const patchId = crypto.randomUUID();
  const previousStates: Record<string, string | null> = {};

  for (const patch of patches) {
    // backup
    const prevContent = await FileOps.read(patch.path);
    previousStates[patch.path] = prevContent;

    if (patch.action === 'create' || patch.action === 'update') {
      await FileOps.write(patch.path, patch.content || '');
    } else if (patch.action === 'delete') {
      await FileOps.delete(patch.path);
    }
  }

  rollbackStore.saveHistory({
    id: patchId,
    timestamp: Date.now(),
    patches,
    previousStates
  });

  return patchId;
}
