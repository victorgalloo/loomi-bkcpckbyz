'use client';

import { AuthGuard } from '@/components/shared/AuthGuard';
import { Sidebar } from '@/components/shared/Sidebar';
import { MobileNav } from '@/components/shared/MobileNav';
import { OnboardingTutorial } from '@/components/shared/OnboardingTutorial';
import { CommandPalette } from '@/components/shared/CommandPalette';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex h-screen flex-col md:flex-row overflow-hidden">
        <div className="hidden md:block">
          <Sidebar />
        </div>
        <main className="flex-1 overflow-hidden pb-16 md:pb-0">{children}</main>
        <MobileNav />
      </div>
      <OnboardingTutorial />
      <CommandPalette />
    </AuthGuard>
  );
}
