'use client';

import { useState } from 'react';
import { Menu, Sun, Moon } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { AuthGuard } from '@/components/shared/AuthGuard';
import { Sidebar, MobileSidebar } from '@/components/shared/Sidebar';
import { OnboardingTutorial } from '@/components/shared/OnboardingTutorial';
import { CommandPalette } from '@/components/shared/CommandPalette';

const breadcrumbMap: Record<string, string> = {
  '/inbox': 'Inbox',
  '/leads': 'Leads',
  '/leads/pipeline': 'Pipeline',
  '/handoff': 'Handoff',
  '/analytics': 'Analytics',
  '/calendar': 'Calendario',
  '/broadcast': 'Broadcasts',
  '/settings': 'Settings',
  '/test': 'Pruebas',
};

function getBreadcrumb(pathname: string) {
  for (const [path, label] of Object.entries(breadcrumbMap)) {
    if (pathname === path || pathname?.startsWith(path + '/')) return label;
  }
  return 'Overview';
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const toggleTheme = () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('loomi-theme', next);
  };

  return (
    <AuthGuard>
      <div className="flex h-screen overflow-hidden">
        {/* Desktop sidebar */}
        <div className="hidden md:block">
          <Sidebar />
        </div>

        {/* Mobile sidebar */}
        <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />

        {/* Main content */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Top bar */}
          <header className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-background px-4 md:px-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="md:hidden text-foreground"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="text-sm font-medium text-foreground">
                {getBreadcrumb(pathname)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Connection badge */}
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium text-terminal-green bg-terminal-green/10">
                <div className="w-1.5 h-1.5 rounded-full bg-terminal-green" />
                <span className="hidden sm:inline">Conectado</span>
              </div>

              {/* Theme toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full bg-surface-2 hover:bg-border transition-colors"
                title="Cambiar tema"
              >
                {/* Sun icon shown in dark, Moon in light — CSS swap */}
                <Sun className="h-4 w-4 text-foreground hidden [html[data-theme=dark]_&]:block" />
                <Moon className="h-4 w-4 text-foreground block [html[data-theme=dark]_&]:hidden" />
              </button>

              {/* Cmd+K hint */}
              <kbd className="hidden lg:flex items-center gap-1 px-2 py-1 rounded-md border border-border bg-surface text-xs text-muted font-mono">
                ⌘K
              </kbd>
            </div>
          </header>

          <main className="flex-1 overflow-hidden">{children}</main>
        </div>
      </div>
      <OnboardingTutorial />
      <CommandPalette />
    </AuthGuard>
  );
}
