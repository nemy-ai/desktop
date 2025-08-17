import { useEffect } from 'react';
import { useAppStore } from '@/stores/app-store';
import { Layout } from '@/components/layout/Layout';
import { RunsView } from '@/components/runs/RunsView';
import { CodeWritingDemo } from '@/components/demo/CodeWritingDemo';
import { ApprovalsView } from '@/components/approvals/ApprovalsView';
import { SettingsView } from '@/components/settings/SettingsView';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useTestData } from '@/hooks/useTestData';
import { apiClient } from '@/lib/api';

function App() {
  const { currentView, settings } = useAppStore();

  // Initialize WebSocket connection
  useWebSocket();

  // Set up keyboard shortcuts
  useKeyboardShortcuts();

  // Load test data (remove in production)
  useTestData();

  // Initialize API client
  useEffect(() => {
    apiClient.setConfig(settings);
  }, [settings]);

  // Apply theme on mount
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (settings.theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(settings.theme);
    }
  }, [settings.theme]);

  const renderCurrentView = () => {
    switch (currentView) {
      case 'runs':
        return <RunsView />;
      case 'demo':
        return <CodeWritingDemo />;
      case 'approvals':
        return <ApprovalsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <RunsView />;
    }
  };

  return (
    <ThemeProvider defaultTheme={settings.theme} storageKey="agent-console-theme">
      <Layout>{renderCurrentView()}</Layout>
    </ThemeProvider>
  );
}

export default App;
