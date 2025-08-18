import React from 'react';
import { useAppStore } from '@/stores/app-store';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { cn } from '@/lib/utils';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { sidebarCollapsed, currentView } = useAppStore();

  // Для демо страницы показываем только контент без сайдбара и хедера
  if (currentView === 'demo') {
    return <div className="h-screen">{children}</div>;
  }

  return (
    <div className="flex h-screen bg-background text-foreground">
      {/* Mobile overlay for sidebar */}
      <div className="lg:hidden">
        <Sidebar />
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      <div
        className={cn(
          'flex flex-col flex-1 transition-all duration-300',
          'lg:ml-64', // Desktop sidebar
          sidebarCollapsed && 'lg:ml-16'
        )}
      >
        <Header />
        <main className="flex-1 overflow-hidden p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
