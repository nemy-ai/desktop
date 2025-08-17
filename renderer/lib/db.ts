import Dexie, { Table } from 'dexie';
import { Run, Step, Log } from '@/types';

export interface CachedRun extends Run {
  cachedAt: number;
}

export interface CachedStep extends Step {
  cachedAt: number;
}

export interface CachedLog extends Log {
  cachedAt: number;
}

export class AgentDatabase extends Dexie {
  runs!: Table<CachedRun>;
  steps!: Table<CachedStep>;
  logs!: Table<CachedLog>;

  constructor() {
    super('AgentConsoleDB');

    this.version(1).stores({
      runs: '&id, status, createdAt, updatedAt, cachedAt',
      steps: '&id, runId, sequence, status, cachedAt',
      logs: '&id, runId, stepId, level, at, cachedAt',
    });
  }

  // Cache management
  async cacheRuns(runs: Run[]): Promise<void> {
    const cachedRuns = runs.map((run) => ({
      ...run,
      cachedAt: Date.now(),
    }));
    await this.runs.bulkPut(cachedRuns);
  }

  async cacheSteps(runId: string, steps: Step[]): Promise<void> {
    const cachedSteps = steps.map((step) => ({
      ...step,
      cachedAt: Date.now(),
    }));

    // Clear old steps for this run
    await this.steps.where('runId').equals(runId).delete();
    await this.steps.bulkAdd(cachedSteps);
  }

  async cacheLogs(runId: string, logs: Log[]): Promise<void> {
    const cachedLogs = logs.map((log) => ({
      ...log,
      cachedAt: Date.now(),
    }));

    // Only cache new logs to avoid duplicates
    const existingLogIds = await this.logs.where('runId').equals(runId).primaryKeys();

    const newLogs = cachedLogs.filter((log) => !existingLogIds.includes(log.id));

    if (newLogs.length > 0) {
      await this.logs.bulkAdd(newLogs);
    }
  }

  // Retrieval methods
  async getCachedRuns(limit = 50): Promise<CachedRun[]> {
    return this.runs.orderBy('updatedAt').reverse().limit(limit).toArray();
  }

  async getCachedSteps(runId: string): Promise<CachedStep[]> {
    return this.steps.where('runId').equals(runId).sortBy('sequence');
  }

  async getCachedLogs(runId: string, limit = 1000): Promise<CachedLog[]> {
    return this.logs.where('runId').equals(runId).limit(limit).toArray();
  }

  // Cleanup methods
  async cleanupOldData(maxAgeMs = 7 * 24 * 60 * 60 * 1000): Promise<void> {
    const cutoff = Date.now() - maxAgeMs;

    await Promise.all([
      this.runs.where('cachedAt').below(cutoff).delete(),
      this.steps.where('cachedAt').below(cutoff).delete(),
      this.logs.where('cachedAt').below(cutoff).delete(),
    ]);
  }

  async clearCache(): Promise<void> {
    await Promise.all([this.runs.clear(), this.steps.clear(), this.logs.clear()]);
  }

  // Statistics
  async getCacheStats(): Promise<{
    runs: number;
    steps: number;
    logs: number;
    totalSize: number;
  }> {
    const [runsCount, stepsCount, logsCount] = await Promise.all([
      this.runs.count(),
      this.steps.count(),
      this.logs.count(),
    ]);

    // Rough size estimation (not exact but gives an idea)
    const totalSize = runsCount * 1000 + stepsCount * 500 + logsCount * 200;

    return {
      runs: runsCount,
      steps: stepsCount,
      logs: logsCount,
      totalSize,
    };
  }
}

export const db = new AgentDatabase();
