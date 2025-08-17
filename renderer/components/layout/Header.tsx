import React from 'react';
import { useAppStore } from '@/stores/app-store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Moon, Sun, Monitor, Menu } from 'lucide-react';
import { useTheme } from './ThemeProvider';

export function Header() {
  const { currentView, currentRunId, runs, sidebarCollapsed, setSidebarCollapsed } = useAppStore();
  const { theme, setTheme } = useTheme();

  const currentRun = currentRunId ? runs.find((r) => r.id === currentRunId) : null;

  const getViewTitle = () => {
    switch (currentView) {
      case 'runs':
        return currentRun ? `Run: ${currentRun.name}` : 'Runs';
      case 'approvals':
        return 'Approvals';
      case 'settings':
        return 'Settings';
      default:
        return 'Agent Console';
    }
  };

  const getStatusBadge = () => {
    if (!currentRun) return null;

    const variants = {
      running: 'running' as const,
      done: 'success' as const,
      failed: 'destructive' as const,
      stopping: 'warning' as const,
    };

    return <Badge variant={variants[currentRun.status]}>{currentRun.status}</Badge>;
  };

  const cycleTheme = () => {
    const themes = ['light', 'dark', 'system'] as const;
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  const getThemeIcon = () => {
    switch (theme) {
      case 'light':
        return <Sun className="h-4 w-4" />;
      case 'dark':
        return <Moon className="h-4 w-4" />;
      case 'system':
        return <Monitor className="h-4 w-4" />;
    }
  };

  return (
    <header className="flex items-center justify-between px-4 lg:px-6 py-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center space-x-3 lg:space-x-4">
        {/* Mobile sidebar toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3">
          <h1 className="text-lg lg:text-xl font-semibold">{getViewTitle()}</h1>
          {getStatusBadge()}
        </div>
      </div>

      <div className="flex items-center space-x-2">
        {/* Search */}
        {currentView === 'runs' && (
          <Button variant="outline" size="sm" className="hidden sm:flex">
            <Search className="h-4 w-4 mr-2" />
            <span className="hidden md:inline">Search runs...</span>
            <span className="md:hidden">Search</span>
          </Button>
        )}

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={cycleTheme}
          title={`Current theme: ${theme}`}
          className="shrink-0"
        >
          {getThemeIcon()}
        </Button>
      </div>
    </header>
  );
}
