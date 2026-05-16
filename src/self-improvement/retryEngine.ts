import { ErrorAnalyzer } from './errorAnalyzer';
import { RecoveryManager } from './recoveryManager';
import { brain } from '../project-brain/brain';

export class RetryEngine {
  private MAX_RETRIES = 3;

  async executeWithRetry(operation: () => Promise<any>, agentId: string) {
    let attempts = 0;
    while (attempts < this.MAX_RETRIES) {
      try {
        return await operation();
      } catch (e) {
        attempts++;
        const errorType = ErrorAnalyzer.analyze(e);
        brain.memory.rememberBug(`Agent ${agentId} failed: ${e}. Type: ${errorType}. Attempt ${attempts}/${this.MAX_RETRIES}`);
        
        if (attempts >= this.MAX_RETRIES) {
          throw new Error(`Execution failed after ${this.MAX_RETRIES} attempts. Last error: ${e}`);
        }
        
        const strategy = RecoveryManager.attemptRecovery(agentId, errorType);
        console.log(`[Self-Improvement] Applying recovery strategy: ${strategy.action}`);
      }
    }
  }
}
