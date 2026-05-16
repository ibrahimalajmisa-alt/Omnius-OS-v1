import { brain } from '../project-brain/brain';
import { useStore } from '../store';

export function assembleContext(message: string) {
  const store = useStore.getState();
  const openFiles = store.openFiles;
  
  return {
    message,
    brainContext: brain.getRelevantContext(),
    openFiles: openFiles.map(f => ({ path: f.path, hasContent: !!f.content.length }))
  };
}
