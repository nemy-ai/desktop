import { useEffect } from 'react';
import { useAppStore } from '@/stores/app-store';

export function useKeyboardShortcuts() {
  const { setCurrentView } = useAppStore();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isCtrlOrCmd = event.ctrlKey || event.metaKey;
      
      // Global shortcuts
      if (isCtrlOrCmd && event.key === 'n') {
        event.preventDefault();
        // TODO: Open new task dialog
        console.log('Open new task dialog (Ctrl/Cmd+N)');
        return;
      }

      if (event.key === 'Escape') {
        // TODO: Close any open dialogs
        console.log('Close dialogs (Esc)');
        return;
      }

      if (isCtrlOrCmd && event.key === 'k') {
        event.preventDefault();
        // TODO: Open search/command palette
        console.log('Open search (Ctrl/Cmd+K)');
        return;
      }

      // Number keys for view switching
      if (!event.ctrlKey && !event.metaKey && !event.altKey) {
        switch (event.key) {
          case '1':
            event.preventDefault();
            setCurrentView('runs');
            break;
          case '2':
            event.preventDefault();
            setCurrentView('approvals');
            break;
          case '3':
            event.preventDefault();
            setCurrentView('settings');
            break;
        }
      }

      // Approval shortcuts (when focused on approval)
      const activeElement = document.activeElement;
      if (activeElement?.closest('[data-approval-item]')) {
        if (event.key === 'Enter') {
          event.preventDefault();
          // TODO: Approve focused approval
          console.log('Approve focused item (Enter)');
          return;
        }
        
        if (event.key === 'r') {
          event.preventDefault();
          // TODO: Reject focused approval
          console.log('Reject focused item (R)');
          return;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [setCurrentView]);
}
