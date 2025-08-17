export type RunStatus = 'running' | 'done' | 'failed' | 'stopping';
export type StepStatus = 'planned' | 'running' | 'done' | 'failed';
export type LogLevel = 'info' | 'warn' | 'error' | 'debug';

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  repo?: string;
  agentName?: string;
  links?: {
    pr?: string;
    mr?: string;
    ci?: string;
    tracker?: string;
  };
  createdAt: string;
  updatedAt?: string;
}

export interface Step {
  id: string;
  runId: string;
  title: string;
  type: string;
  status: StepStatus;
  sequence: number;
  meta?: Record<string, any>;
}

export interface Log {
  id: string;
  runId: string;
  stepId?: string | null;
  level: LogLevel;
  text: string;
  at: string;
}

// Новые типы для отображения изменений файлов
export interface FileChange {
  id: string;
  stepId: string;
  runId: string;
  filePath: string;
  fileName: string;
  changeType: 'create' | 'modify' | 'delete';
  content?: string;
  diff?: string;
  at: string;
  status: 'pending' | 'applying' | 'completed' | 'failed';
}

export interface CodeGeneration {
  id: string;
  stepId: string;
  runId: string;
  filePath: string;
  fileName: string;
  content: string;
  isGenerating: boolean;
  progress: number; // 0-100
  at: string;
  status: 'pending' | 'applying' | 'completed' | 'failed';
}

export interface TaskSubmit {
  title: string;
  description: string;
  repo: {
    type: 'local' | 'git';
    path?: string;
    url?: string;
    branch?: string;
  };
  docs: {
    urls: string[];
    files: {
      name: string;
      type: string;
      size: number;
      dataBase64: string;
    }[];
  };
  limits?: {
    maxFiles?: number;
    maxLines?: number;
    timeoutSec?: number;
  };
  gates?: {
    requireApprovalFor: ('push' | 'pr' | 'message')[];
  };
  metadata?: Record<string, string>;
}

export interface Settings {
  baseUrl: string;
  wsUrl: string;
  bearerToken: string;
  theme: 'system' | 'dark' | 'light';
  language: string;
}

export interface ApprovalRequest {
  id: string;
  runId: string;
  stepId: string;
  runName: string;
  stepTitle: string;
  requestedAt: string;
  meta?: Record<string, any>;
}

// IPC Types
export interface IpcApi {
  dialog: {
    openDir: () => Promise<string | null>;
    openFiles: () => Promise<FileInfo[]>;
  };
  fs: {
    readFilesBase64: (filePaths: string[]) => Promise<FileBase64[]>;
  };
  app: {
    openExternal: (url: string) => Promise<void>;
  };
}

export interface FileInfo {
  name: string;
  path: string;
  size: number;
}

export interface FileBase64 {
  name: string;
  type: string;
  size: number;
  base64: string;
  dataBase64: string; // Добавляем для совместимости
}

// WebSocket Message Types
export interface WsMessage {
  type:
    | 'run_started'
    | 'run_updated'
    | 'run_finished'
    | 'step_planned'
    | 'step_started'
    | 'step_output'
    | 'step_finished'
    | 'step_request_approval'
    | 'run_stopping';
  data: any;
}

declare global {
  interface Window {
    electronAPI: IpcApi;
  }
}
