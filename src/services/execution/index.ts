import {
  ExecutionProvider,
  PaperExecutionProvider,
  LiveExecutionProvider,
} from './executionProvider';
import { TradingMode } from '../../types';

class ExecutionManager {
  private paperProvider: PaperExecutionProvider;
  private liveProvider: LiveExecutionProvider;

  constructor() {
    this.paperProvider = new PaperExecutionProvider();
    this.liveProvider = new LiveExecutionProvider();
  }

  getProvider(mode: TradingMode): ExecutionProvider {
    return mode === 'LIVE' ? this.liveProvider : this.paperProvider;
  }

  getPaperProvider(): PaperExecutionProvider {
    return this.paperProvider;
  }

  getLiveProvider(): LiveExecutionProvider {
    return this.liveProvider;
  }
}

export const executionManager = new ExecutionManager();
export * from './executionProvider';
