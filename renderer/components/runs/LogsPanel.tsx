import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Virtuoso } from 'react-virtuoso';
import { Log, LogLevel } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, Filter, Copy, Download, Pause, Play, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LogsPanelProps {
  logs: Log[];
  runId: string;
}

export function LogsPanel({ logs, runId }: LogsPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState<LogLevel | 'all'>('all');
  const [autoScroll, setAutoScroll] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const virtuosoRef = useRef<any>(null);

  // Filter logs based on search and level
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesSearch =
        !searchTerm || log.text.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesLevel = levelFilter === 'all' || log.level === levelFilter;
      return matchesSearch && matchesLevel;
    });
  }, [logs, searchTerm, levelFilter]);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (autoScroll && virtuosoRef.current) {
      virtuosoRef.current.scrollToIndex(filteredLogs.length - 1);
    }
  }, [filteredLogs, autoScroll]);

  const handleCopyLogs = () => {
    const text = filteredLogs
      .map((log) => `[${log.level.toUpperCase()}] ${new Date(log.at).toISOString()} ${log.text}`)
      .join('\n');
    navigator.clipboard.writeText(text);
  };

  const handleDownloadLogs = () => {
    const text = filteredLogs
      .map((log) => `[${log.level.toUpperCase()}] ${new Date(log.at).toISOString()} ${log.text}`)
      .join('\n');

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logs-${runId}-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getLevelColor = (level: LogLevel) => {
    switch (level) {
      case 'error':
        return 'text-red-600 dark:text-red-400';
      case 'warn':
        return 'text-yellow-600 dark:text-yellow-400';
      case 'debug':
        return 'text-gray-500 dark:text-gray-400';
      default:
        return 'text-foreground';
    }
  };

  const getLevelBg = (level: LogLevel) => {
    switch (level) {
      case 'error':
        return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      case 'warn':
        return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
      case 'debug':
        return 'bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800';
      default:
        return 'bg-muted border-border';
    }
  };

  const renderLogItem = (index: number, log: Log) => (
    <div key={log.id} className={cn('p-3 border-b font-mono text-xs', getLevelBg(log.level))}>
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-xs">
            {log.level}
          </Badge>
          <span className="text-muted-foreground">{new Date(log.at).toLocaleTimeString()}</span>
          {log.stepId && (
            <span className="text-muted-foreground text-xs">Step {log.stepId.slice(0, 8)}</span>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-4 w-4 opacity-50 hover:opacity-100"
          onClick={() => navigator.clipboard.writeText(log.text)}
        >
          <Copy className="h-3 w-3" />
        </Button>
      </div>
      <div className={cn('whitespace-pre-wrap break-words', getLevelColor(log.level))}>
        {log.text}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border bg-background">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0 mb-3">
          <h3 className="font-semibold">Logs ({filteredLogs.length})</h3>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setAutoScroll(!autoScroll)}
              title={autoScroll ? 'Pause auto-scroll' : 'Resume auto-scroll'}
            >
              {autoScroll ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleCopyLogs} title="Copy all logs">
              <Copy className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleDownloadLogs} title="Download logs">
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="flex items-center space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search logs... (Ctrl+K)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" size="icon" onClick={() => setShowFilters(!showFilters)}>
            <ChevronDown
              className={cn('h-4 w-4 transition-transform', showFilters && 'rotate-180')}
            />
          </Button>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="mt-3 flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">Level:</span>
            {(['all', 'info', 'warn', 'error', 'debug'] as const).map((level) => (
              <Button
                key={level}
                variant={levelFilter === level ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLevelFilter(level)}
                className="text-xs"
              >
                {level}
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Logs */}
      <div className="flex-1 overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground text-sm">
              {logs.length === 0 ? 'No logs yet' : 'No logs match your filter'}
            </p>
          </div>
        ) : (
          <Virtuoso
            ref={virtuosoRef}
            data={filteredLogs}
            totalCount={filteredLogs.length}
            itemContent={(index, log) => renderLogItem(index, log)}
            followOutput={autoScroll}
            className="h-full"
          />
        )}
      </div>
    </div>
  );
}
