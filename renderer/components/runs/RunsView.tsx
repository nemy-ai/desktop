import React from 'react';
import { useAppStore } from '@/stores/app-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LogsPanel } from './LogsPanel';
import { FileChangesPanel } from './FileChangesPanel';
import { formatRelativeTime } from '@/lib/utils';
import { Play, Square, Activity } from 'lucide-react';

export function RunsView() {
  const { runs, currentRunId, setCurrentRun } = useAppStore();

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'running':
        return 'running';
      case 'done':
        return 'success';
      case 'failed':
        return 'destructive';
      case 'stopping':
        return 'warning';
      default:
        return 'secondary';
    }
  };

  if (runs.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Play className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold">No runs yet</h3>
          <p className="text-muted-foreground mb-4">
            Create a new task to start your first agent run.
          </p>
          <Button>
            <Play className="h-4 w-4 mr-2" />
            New Task
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row h-full">
      {/* Runs List */}
      <div className="w-full lg:w-1/3 border-b lg:border-b-0 lg:border-r border-border overflow-y-auto">
        <div className="p-4">
          <h2 className="text-lg font-semibold mb-4">Recent Runs</h2>
          <div className="space-y-3">
            {runs.map((run) => (
              <Card
                key={run.id}
                className={`cursor-pointer transition-colors hover:bg-accent ${
                  currentRunId === run.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setCurrentRun(run.id)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">{run.name}</CardTitle>
                    <Badge variant={getStatusVariant(run.status) as any}>{run.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    {run.repo && <div className="mb-1">📁 {run.repo}</div>}
                    <div>{formatRelativeTime(run.createdAt)}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Run Details */}
      <div className="flex-1 flex flex-col min-h-0">
        {currentRunId ? (
          <RunDetails runId={currentRunId} />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-muted-foreground">
              <Square className="h-12 w-12 mx-auto mb-4" />
              <p>Select a run to view details</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface RunDetailsProps {
  runId: string;
}

function RunDetails({ runId }: RunDetailsProps) {
  const { runs, steps, logs, fileChanges, codeGenerations } = useAppStore();

  const run = runs.find((r) => r.id === runId);
  const runSteps = steps[runId] || [];
  const runLogs = logs[runId] || [];
  const runFileChanges = fileChanges[runId] || [];
  const runCodeGenerations = codeGenerations[runId] || [];

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'running':
        return 'running';
      case 'done':
        return 'success';
      case 'failed':
        return 'destructive';
      case 'stopping':
        return 'warning';
      default:
        return 'secondary';
    }
  };

  if (!run) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Run not found</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Run Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{run.name}</h1>
            <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-2">
              {run.repo && <span>📁 {run.repo}</span>}
              {run.agentName && <span>🤖 {run.agentName}</span>}
              <span>⏰ {formatRelativeTime(run.createdAt)}</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant={getStatusVariant(run.status) as any} className="text-sm">
              {run.status}
            </Badge>
            {run.status === 'running' && (
              <Button variant="destructive" size="sm">
                Stop Run
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content - Three Panels */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Panel: Steps Timeline */}
        <div className="w-full lg:w-1/4 border-b lg:border-b-0 lg:border-r border-border overflow-y-auto p-4">
          <div className="flex items-center space-x-2 mb-4">
            <Activity className="h-4 w-4" />
            <h3 className="font-semibold">Steps ({runSteps.length})</h3>
          </div>
          {runSteps.length === 0 ? (
            <p className="text-muted-foreground text-sm">No steps yet</p>
          ) : (
            <div className="space-y-3">
              {runSteps.map((step) => (
                <Card key={step.id} className="card-modern">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm">{step.title}</CardTitle>
                      <Badge variant={getStatusVariant(step.status) as any}>{step.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xs text-muted-foreground">Type: {step.type}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Center Panel: File Changes (Main Focus) */}
        <div className="w-full lg:w-1/2 border-b lg:border-b-0 lg:border-r border-border">
          <FileChangesPanel fileChanges={runFileChanges} codeGenerations={runCodeGenerations} />
        </div>

        {/* Right Panel: Logs */}
        <div className="w-full lg:w-1/4">
          <LogsPanel logs={runLogs} runId={runId} />
        </div>
      </div>
    </div>
  );
}
