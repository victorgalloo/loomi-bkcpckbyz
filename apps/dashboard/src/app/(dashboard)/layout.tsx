'use client';

import { AuthGuard } from '@/components/shared/AuthGuard';
import { Sidebar } from '@/components/shared/Sidebar';
import { OnboardingTutorial } from '@/components/shared/OnboardingTutorial';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex h-screen overflow-hidden">
        <div className="hidden md:block">
          <Sidebar />
        </div>
        <main className="flex-1 overflow-hidden">{children}</main>
      </div>
      <OnboardingTutorial />
    </AuthGuard>
  );
}
