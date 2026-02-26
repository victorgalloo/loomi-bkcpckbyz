'use client';

import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  title: string;
  children?: React.ReactNode;
}

export function Header({ title, children }: HeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-wa-border bg-white dark:bg-[#1F2C34] dark:border-[#2A3942] px-4 md:px-6">
      <h1 className="text-lg font-semibold text-wa-text-primary dark:text-white">{title}</h1>
      <div className="flex items-center gap-3">
        {children}
        <ThemeToggle />
        <kbd className="hidden lg:block rounded bg-wa-surface dark:bg-[#2A3942] px-1.5 py-0.5 text-[10px] text-wa-text-secondary font-mono">⌘K</kbd>
      </div>
    </header>
  );
}
