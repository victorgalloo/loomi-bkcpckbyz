'use client';

// MVP: Auth bypassed — go straight to dashboard
export function AuthGuard({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
