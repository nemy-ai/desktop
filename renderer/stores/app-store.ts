import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { Run, Step, Log, Settings, ApprovalRequest, FileChange, CodeGeneration } from '@/types';

interface AppState {
  // UI State
  currentRunId: string | null;
  sidebarCollapsed: boolean;
  currentView: 'runs' | 'demo' | 'approvals' | 'settings';

  // Data
  runs: Run[];
  steps: Record<string, Step[]>; // runId -> steps
  logs: Record<string, Log[]>; // runId -> logs
  approvals: ApprovalRequest[];

  // Новые данные для отображения изменений файлов
  fileChanges: Record<string, FileChange[]>; // runId -> fileChanges
  codeGenerations: Record<string, CodeGeneration[]>; // runId -> codeGenerations

  // Connection
  connected: boolean;
  connecting: boolean;

  // Settings
  settings: Settings;

  // Actions
  setCurrentRun: (runId: string | null) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setCurrentView: (view: 'runs' | 'demo' | 'approvals' | 'settings') => void;

  // Data actions
  setRuns: (runs: Run[]) => void;
  updateRun: (run: Run) => void;
  addRun: (run: Run) => void;

  setSteps: (runId: string, steps: Step[]) => void;
  updateStep: (step: Step) => void;
  addStep: (step: Step) => void;

  setLogs: (runId: string, logs: Log[]) => void;
  addLog: (log: Log) => void;

  setApprovals: (approvals: ApprovalRequest[]) => void;
  addApproval: (approval: ApprovalRequest) => void;
  removeApproval: (approvalId: string) => void;

  // Новые actions для файлов
  setFileChanges: (runId: string, changes: FileChange[]) => void;
  addFileChange: (change: FileChange) => void;
  updateFileChange: (change: FileChange) => void;

  setCodeGenerations: (runId: string, generations: CodeGeneration[]) => void;
  addCodeGeneration: (generation: CodeGeneration) => void;
  updateCodeGeneration: (generation: CodeGeneration) => void;

  setConnected: (connected: boolean) => void;
  setConnecting: (connecting: boolean) => void;

  updateSettings: (settings: Partial<Settings>) => void;
}

export const useAppStore = create<AppState>()(
  devtools(
    (set) => ({
      // Initial state
      currentRunId: null,
      sidebarCollapsed: false,
      currentView: 'runs',

      runs: [],
      steps: {},
      logs: {},
      approvals: [],

      // Новые данные
      fileChanges: {},
      codeGenerations: {},

      connected: false,
      connecting: false,

      settings: {
        baseUrl: 'http://localhost:8080',
        wsUrl: 'ws://localhost:8080/ws',
        bearerToken: '',
        theme: 'system',
        language: 'en',
      },

      // UI Actions
      setCurrentRun: (runId) => set({ currentRunId: runId }),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setCurrentView: (view) => set({ currentView: view }),

      // Data actions
      setRuns: (runs) => set({ runs }),
      updateRun: (updatedRun) =>
        set((state) => ({
          runs: state.runs.map((run) => (run.id === updatedRun.id ? updatedRun : run)),
        })),
      addRun: (run) =>
        set((state) => ({
          runs: [run, ...state.runs],
        })),

      setSteps: (runId, steps) =>
        set((state) => ({
          steps: { ...state.steps, [runId]: steps },
        })),
      updateStep: (updatedStep) =>
        set((state) => ({
          steps: {
            ...state.steps,
            [updatedStep.runId]: (state.steps[updatedStep.runId] || []).map((step) =>
              step.id === updatedStep.id ? updatedStep : step
            ),
          },
        })),
      addStep: (step) =>
        set((state) => ({
          steps: {
            ...state.steps,
            [step.runId]: [...(state.steps[step.runId] || []), step].sort(
              (a, b) => a.sequence - b.sequence
            ),
          },
        })),

      setLogs: (runId, logs) =>
        set((state) => ({
          logs: { ...state.logs, [runId]: logs },
        })),
      addLog: (log) =>
        set((state) => ({
          logs: {
            ...state.logs,
            [log.runId]: [...(state.logs[log.runId] || []), log],
          },
        })),

      setApprovals: (approvals) => set({ approvals }),
      addApproval: (approval) =>
        set((state) => ({
          approvals: [...state.approvals, approval],
        })),
      removeApproval: (approvalId) =>
        set((state) => ({
          approvals: state.approvals.filter((a) => a.id !== approvalId),
        })),

      // Новые actions для файлов
      setFileChanges: (runId, changes) =>
        set((state) => ({
          fileChanges: { ...state.fileChanges, [runId]: changes },
        })),
      addFileChange: (change) =>
        set((state) => ({
          fileChanges: {
            ...state.fileChanges,
            [change.runId]: [...(state.fileChanges[change.runId] || []), change],
          },
        })),
      updateFileChange: (updatedChange) =>
        set((state) => ({
          fileChanges: {
            ...state.fileChanges,
            [updatedChange.runId]: (state.fileChanges[updatedChange.runId] || []).map((change) =>
              change.id === updatedChange.id ? updatedChange : change
            ),
          },
        })),

      setCodeGenerations: (runId, generations) =>
        set((state) => ({
          codeGenerations: { ...state.codeGenerations, [runId]: generations },
        })),
      addCodeGeneration: (generation) =>
        set((state) => ({
          codeGenerations: {
            ...state.codeGenerations,
            [generation.runId]: [...(state.codeGenerations[generation.runId] || []), generation],
          },
        })),
      updateCodeGeneration: (updatedGeneration) =>
        set((state) => ({
          codeGenerations: {
            ...state.codeGenerations,
            [updatedGeneration.runId]: (state.codeGenerations[updatedGeneration.runId] || []).map(
              (gen) => (gen.id === updatedGeneration.id ? updatedGeneration : gen)
            ),
          },
        })),

      setConnected: (connected) => set({ connected }),
      setConnecting: (connecting) => set({ connecting }),

      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),
    }),
    { name: 'app-store' }
  )
);
