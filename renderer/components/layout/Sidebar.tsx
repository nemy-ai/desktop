import React, { useState } from 'react';
import { useAppStore } from '@/stores/app-store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { NewTaskDialog } from '@/components/tasks/NewTaskDialog';
import { cn } from '@/lib/utils';
import {
  Play,
  CheckCircle,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Activity,
  Menu,
  X,
  Code,
} from 'lucide-react';

export function Sidebar() {
  const {
    sidebarCollapsed,
    setSidebarCollapsed,
    currentView,
    setCurrentView,
    approvals,
    connected,
  } = useAppStore();

  const [showNewTaskDialog, setShowNewTaskDialog] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navItems = [
    {
      id: 'runs' as const,
      label: 'Runs',
      icon: Play,
      badge: null,
    },
    {
      id: 'demo' as const,
      label: 'Code Demo',
      icon: Code,
      badge: null,
    },
    {
      id: 'approvals' as const,
      label: 'Approvals',
      icon: CheckCircle,
      badge: approvals.length > 0 ? approvals.length : null,
    },
    {
      id: 'settings' as const,
      label: 'Settings',
      icon: Settings,
      badge: null,
    },
  ];

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={() => setIsMobileOpen(true)}
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <div
        className={cn(
          'fixed left-0 top-0 z-50 h-screen bg-card border-r border-border transition-all duration-300 flex flex-col lg:hidden',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full',
          'w-64'
        )}
      >
        <SidebarContent onClose={() => setIsMobileOpen(false)} isMobile={true} />
      </div>

      {/* Desktop sidebar */}
      <div
        className={cn(
          'hidden lg:flex fixed left-0 top-0 z-50 h-screen bg-card border-r border-border transition-all duration-300 flex-col',
          sidebarCollapsed ? 'w-16' : 'w-64'
        )}
      >
        <SidebarContent
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
          isMobile={false}
        />
      </div>
    </>
  );
}

interface SidebarContentProps {
  sidebarCollapsed?: boolean;
  setSidebarCollapsed?: (collapsed: boolean) => void;
  onClose?: () => void;
  isMobile: boolean;
}

function SidebarContent({
  sidebarCollapsed = false,
  setSidebarCollapsed,
  onClose,
  isMobile,
}: SidebarContentProps) {
  const { currentView, setCurrentView, approvals, connected } = useAppStore();

  const [showNewTaskDialog, setShowNewTaskDialog] = useState(false);

  const navItems = [
    {
      id: 'runs' as const,
      label: 'Runs',
      icon: Play,
      badge: null,
    },
    {
      id: 'demo' as const,
      label: 'Code Demo',
      icon: Code,
      badge: null,
    },
    {
      id: 'approvals' as const,
      label: 'Approvals',
      icon: CheckCircle,
      badge: approvals.length > 0 ? approvals.length : null,
    },
    {
      id: 'settings' as const,
      label: 'Settings',
      icon: Settings,
      badge: null,
    },
  ];

  const handleViewChange = (view: typeof currentView) => {
    setCurrentView(view);
    if (isMobile && onClose) {
      onClose();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        {!sidebarCollapsed && (
          <div className="flex items-center space-x-2">
            <Activity className="h-6 w-6 text-primary" />
            <span className="font-semibold text-lg">Agent Console</span>
          </div>
        )}
        <div className="flex items-center space-x-2">
          {isMobile && (
            <Button variant="ghost" size="icon" onClick={onClose} className="shrink-0">
              <X className="h-4 w-4" />
            </Button>
          )}
          {!isMobile && setSidebarCollapsed && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="shrink-0"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Connection Status */}
      <div className="px-4 py-2">
        <div
          className={cn(
            'flex items-center space-x-2 text-xs',
            sidebarCollapsed && !isMobile && 'justify-center'
          )}
        >
          <div className={cn('w-2 h-2 rounded-full', connected ? 'bg-green-500' : 'bg-red-500')} />
          {(!sidebarCollapsed || isMobile) && (
            <span className="text-muted-foreground">
              {connected ? 'Connected' : 'Disconnected'}
            </span>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;

          return (
            <Button
              key={item.id}
              variant={isActive ? 'secondary' : 'ghost'}
              className={cn(
                'w-full justify-start',
                sidebarCollapsed && !isMobile && 'justify-center px-2'
              )}
              onClick={() => handleViewChange(item.id)}
            >
              <Icon className={cn('h-4 w-4', (!sidebarCollapsed || isMobile) && 'mr-2')} />
              {(!sidebarCollapsed || isMobile) && (
                <>
                  <span>{item.label}</span>
                  {item.badge && (
                    <Badge variant="destructive" className="ml-auto">
                      {item.badge}
                    </Badge>
                  )}
                </>
              )}
            </Button>
          );
        })}
      </nav>

      {/* New Task Button */}
      <div className="p-4 border-t border-border">
        <Button
          className={cn('w-full', sidebarCollapsed && !isMobile && 'px-2')}
          onClick={() => setShowNewTaskDialog(true)}
        >
          <Plus className={cn('h-4 w-4', (!sidebarCollapsed || isMobile) && 'mr-2')} />
          {(!sidebarCollapsed || isMobile) && 'New Task'}
        </Button>
      </div>

      <NewTaskDialog open={showNewTaskDialog} onOpenChange={setShowNewTaskDialog} />
    </div>
  );
}
