'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { api } from '@/lib/api';
import { TrialExpired } from './TrialExpired';

export type UserRole = 'admin' | 'agent' | 'viewer';

interface UserRoleContextValue {
  role: UserRole;
  isAdmin: boolean;
  canWrite: boolean; // admin or agent
}

const UserRoleContext = createContext<UserRoleContextValue>({
  role: 'viewer',
  isAdmin: false,
  canWrite: false,
});

export function useUserRole() {
  return useContext(UserRoleContext);
}

/**
 * AuthGuard — protects dashboard routes.
 *
 * Flow:
 * 1. Check Supabase session → no session = redirect to /login
 * 2. Check profile.onboarding_completed:
 *    - null (no profile yet) → let through (middleware will create it on first API call)
 *    - false → redirect to /onboarding (new user who hasn't finished setup)
 *    - true → let through
 * 3. Check trial: if plan=free and trial_ends_at < now → show paywall
 * 4. If profile query fails (RLS, network, etc) → let through (fail open, don't trap users)
 * 5. Never redirect if already on /onboarding
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [trialExpired, setTrialExpired] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>('viewer');
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
          if (!cancelled) router.replace('/login');
          if (!cancelled) setLoading(false);
          return;
        }

        // Skip onboarding check if we're already on the onboarding page
        if (pathname === '/onboarding') {
          if (!cancelled) { setAuthenticated(true); setLoading(false); }
          return;
        }

        // Check onboarding status and trial — fail open (don't trap users on errors)
        try {
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('onboarding_completed, organization_id, role')
            .eq('id', session.user.id)
            .single();

          // Set user role from profile
          if (!error && profile?.role) {
            if (!cancelled) setUserRole(profile.role as UserRole);
          }

          // Only redirect if we have a definitive "not completed" answer
          if (!error && profile && profile.onboarding_completed === false) {
            // Before redirecting, trigger a server API call so the auth middleware
            // can auto-accept any pending team invite (which sets onboarding_completed=true)
            try {
              await api.get('/api/team/members');
              // Re-check profile — middleware may have accepted an invite
              const { data: freshProfile } = await supabase
                .from('profiles')
                .select('onboarding_completed, organization_id, role')
                .eq('id', session.user.id)
                .single();
              if (freshProfile?.onboarding_completed === true) {
                // Invite was auto-accepted — skip onboarding
                if (freshProfile.role && !cancelled) setUserRole(freshProfile.role as UserRole);
                if (!cancelled) { setAuthenticated(true); setLoading(false); }
                return;
              }
            } catch {
              // API call failed — proceed with redirect
            }
            if (!cancelled) { router.replace('/onboarding'); setLoading(false); }
            return;
          }

          // Check trial expiration (skip for superadmins)
          if (!error && profile?.organization_id) {
            try {
              // Check if superadmin
              const { data: adminCheck } = await supabase
                .from('profiles')
                .select('is_superadmin')
                .eq('id', session.user.id)
                .single();

              if (!adminCheck?.is_superadmin) {
                const { data: org } = await supabase
                  .from('organizations')
                  .select('plan, trial_ends_at')
                  .eq('id', profile.organization_id)
                  .single();

                if (org && org.plan === 'free' && org.trial_ends_at) {
                  const trialEnd = new Date(org.trial_ends_at);
                  if (trialEnd < new Date()) {
                    if (!cancelled) { setTrialExpired(true); setLoading(false); }
                    return;
                  }
                }
              }
            } catch {
              // Fail open on trial check errors
            }
          }
        } catch {
          // Fail open — don't trap users if the check itself errors
        }

        if (!cancelled) { setAuthenticated(true); setLoading(false); }
      } catch {
        // Session check failed — redirect to login
        if (!cancelled) { router.replace('/login'); setLoading(false); }
      }
    };

    check();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setAuthenticated(false);
        setTrialExpired(false);
        router.replace('/login');
      } else {
        setAuthenticated(true);
      }
    });

    return () => { cancelled = true; subscription.unsubscribe(); };
  }, [router, pathname]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-green">
            <span className="text-xl font-bold text-background">L</span>
          </div>
          <div className="h-1 w-24 overflow-hidden rounded-full bg-[#E0E0E0]">
            <div className="h-full w-1/2 animate-[shimmer_1s_ease-in-out_infinite] rounded-full bg-accent-green" />
          </div>
        </div>
      </div>
    );
  }

  if (trialExpired) return <TrialExpired />;

  if (!authenticated) return null;

  const roleValue: UserRoleContextValue = {
    role: userRole,
    isAdmin: userRole === 'admin',
    canWrite: userRole === 'admin' || userRole === 'agent',
  };

  return (
    <UserRoleContext.Provider value={roleValue}>
      {children}
    </UserRoleContext.Provider>
  );
}
