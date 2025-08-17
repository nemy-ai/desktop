import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileChange, CodeGeneration } from '@/types';
import { LiveCodeEditor } from './LiveCodeEditor';
import { CodeHighlighter } from '@/components/ui/code-highlighter';
import { useAppStore } from '@/stores/app-store';
import {
  FileText,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Code,
  Play,
  Maximize2,
  Minimize2,
} from 'lucide-react';

interface FileChangesPanelProps {
  fileChanges: FileChange[];
  codeGenerations: CodeGeneration[];
}

export function FileChangesPanel({ fileChanges, codeGenerations }: FileChangesPanelProps) {
  const [expandedFiles, setExpandedFiles] = useState<Set<string>>(new Set());
  const [fullscreenFile, setFullscreenFile] = useState<string | null>(null);
  const { updateCodeGeneration } = useAppStore();

  const toggleFileExpansion = (filePath: string) => {
    const newExpanded = new Set(expandedFiles);
    if (newExpanded.has(filePath)) {
      newExpanded.delete(filePath);
    } else {
      newExpanded.add(filePath);
    }
    setExpandedFiles(newExpanded);
  };

  const toggleFullscreen = (filePath: string) => {
    setFullscreenFile(fullscreenFile === filePath ? null : filePath);
  };

  const getChangeIcon = (changeType: string) => {
    switch (changeType) {
      case 'create':
        return <Plus className="h-4 w-4 text-green-500" />;
      case 'modify':
        return <Edit className="h-4 w-4 text-blue-500" />;
      case 'delete':
        return <Trash2 className="h-4 w-4 text-red-500" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'applying':
        return <Play className="h-4 w-4 text-blue-500 animate-pulse" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'applying':
        return 'running';
      case 'pending':
        return 'secondary';
      case 'failed':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const allFiles = [...fileChanges, ...codeGenerations].sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()
  );

  const groupedFiles = allFiles.reduce(
    (acc, item) => {
      const key = 'filePath' in item ? item.filePath : (item as CodeGeneration).filePath;
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(item);
      return acc;
    },
    {} as Record<string, (FileChange | CodeGeneration)[]>
  );

  // Если файл в полноэкранном режиме, показываем только его
  if (fullscreenFile && groupedFiles[fullscreenFile]) {
    const file = groupedFiles[fullscreenFile][0];
    if ('content' in file && 'isGenerating' in file) {
      return (
        <div className="h-full flex flex-col">
          <div className="p-4 border-b border-border bg-background/95 backdrop-blur">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" onClick={() => setFullscreenFile(null)}>
                  <Minimize2 className="h-4 w-4 mr-2" />
                  Back to Files
                </Button>
                <span className="text-sm font-medium">{file.fileName} - Full Screen</span>
              </div>
            </div>
          </div>
          <div className="flex-1">
            <LiveCodeEditor generation={file as CodeGeneration} />
          </div>
        </div>
      );
    }
  }

  if (allFiles.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-muted-foreground">
          <Code className="h-12 w-12 mx-auto mb-4" />
          <p>No file changes yet</p>
          <p className="text-sm">Files will appear here as the agent works</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold">File Changes ({Object.keys(groupedFiles).length})</h3>
        <p className="text-sm text-muted-foreground">Watch the agent modify files in real-time</p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {Object.entries(groupedFiles).map(([filePath, changes]) => {
            const isExpanded = expandedFiles.has(filePath);
            const fileName = filePath.split('/').pop() || filePath;
            const latestChange = changes[0];
            const hasActiveGeneration = changes.some(
              (change) => 'isGenerating' in change && change.isGenerating
            );

            return (
              <Card key={filePath} className="overflow-hidden">
                <CardHeader
                  className="pb-2 cursor-pointer hover:bg-accent/50 transition-colors"
                  onClick={() => toggleFileExpansion(filePath)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                      {getChangeIcon(
                        'changeType' in latestChange ? latestChange.changeType : 'modify'
                      )}
                      <CardTitle className="text-sm font-mono">{fileName}</CardTitle>
                      <span className="text-xs text-muted-foreground font-mono">{filePath}</span>
                      {hasActiveGeneration && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge
                        variant={getStatusVariant(
                          'status' in latestChange ? latestChange.status : 'completed'
                        )}
                      >
                        {changes.length} change{changes.length !== 1 ? 's' : ''}
                      </Badge>
                      {getStatusIcon('status' in latestChange ? latestChange.status : 'completed')}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFullscreen(filePath);
                        }}
                        title="Toggle fullscreen"
                      >
                        <Maximize2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                {isExpanded && (
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      {changes.map((change, index) => (
                        <div key={index} className="border-l-2 border-border pl-3">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              {getChangeIcon('changeType' in change ? change.changeType : 'modify')}
                              <span className="text-sm font-medium">
                                {'changeType' in change ? change.changeType : 'Code Generation'}
                              </span>
                              <Badge
                                variant={getStatusVariant(
                                  'status' in change ? change.status : 'completed'
                                )}
                              >
                                {'status' in change ? change.status : 'completed'}
                              </Badge>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {new Date(change.at).toLocaleTimeString()}
                            </span>
                          </div>

                          {/* Показываем LiveCodeEditor для активной генерации */}
                          {'content' in change &&
                            change.content &&
                            'isGenerating' in change &&
                            change.isGenerating && (
                              <div className="mb-3">
                                <LiveCodeEditor generation={change as CodeGeneration} />
                              </div>
                            )}

                          {/* Показываем содержимое для завершенной генерации */}
                          {'content' in change &&
                            change.content &&
                            'isGenerating' in change &&
                            !change.isGenerating && (
                              <div className="bg-muted rounded-md p-3">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs font-medium text-muted-foreground">
                                    Generated Code
                                  </span>
                                </div>
                                <CodeHighlighter
                                  code={change.content}
                                  language="typescript"
                                  className="text-xs overflow-x-auto"
                                />
                              </div>
                            )}

                          {/* Показываем diff для изменений файлов */}
                          {'diff' in change && change.diff && (
                            <div className="bg-muted rounded-md p-3">
                              <div className="text-xs font-medium text-muted-foreground mb-2">
                                Changes
                              </div>
                              <pre className="text-xs overflow-x-auto">
                                <code className="language-diff">{change.diff}</code>
                              </pre>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
