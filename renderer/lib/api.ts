import { Run, Step, Log, TaskSubmit, Settings } from '@/types';

class ApiClient {
  private baseUrl: string = '';
  private bearerToken: string = '';

  constructor() {
    // Will be set by settings
  }

  setConfig(settings: Settings) {
    this.baseUrl = settings.baseUrl;
    this.bearerToken = settings.bearerToken;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const headers = {
      'Content-Type': 'application/json',
      ...(this.bearerToken && { Authorization: `Bearer ${this.bearerToken}` }),
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Health check
  async healthCheck(): Promise<{ status: string }> {
    return this.request('/healthz');
  }

  // Runs
  async getRuns(limit = 50, cursor?: string): Promise<Run[]> {
    const params = new URLSearchParams({ limit: limit.toString() });
    if (cursor) params.set('cursor', cursor);

    return this.request(`/runs?${params}`);
  }

  async getRun(id: string): Promise<Run> {
    return this.request(`/runs/${id}`);
  }

  async getRunSteps(id: string): Promise<Step[]> {
    return this.request(`/runs/${id}/steps`);
  }

  async getRunLogs(id: string, since?: string): Promise<Log[]> {
    const params = new URLSearchParams();
    if (since) params.set('since', since);

    return this.request(`/runs/${id}/logs?${params}`);
  }

  // Actions
  async stopRun(runId: string, reason?: string): Promise<void> {
    await this.request(`/stop`, {
      method: 'POST',
      body: JSON.stringify({ runId, reason }),
    });
  }

  async approveStep(
    runId: string,
    stepId: string,
    approved: boolean,
    note?: string
  ): Promise<void> {
    await this.request(`/approve`, {
      method: 'POST',
      body: JSON.stringify({ runId, stepId, approved, note }),
    });
  }

  // Tasks
  async createTask(task: TaskSubmit): Promise<{ runId: string }> {
    return this.request('/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    });
  }
}

export const apiClient = new ApiClient();
