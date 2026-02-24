'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';

export default function AuthCallbackPage() {
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Supabase puts tokens in the URL hash — getSession picks them up
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) throw error;
        
        if (session) {
          setStatus('success');
          setTimeout(() => router.push('/onboarding'), 1500);
        } else {
          // Try to exchange the hash params
          const hash = window.location.hash;
          if (hash) {
            const params = new URLSearchParams(hash.substring(1));
            const accessToken = params.get('access_token');
            const refreshToken = params.get('refresh_token');
            if (accessToken && refreshToken) {
              const { error: setError } = await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken,
              });
              if (setError) throw setError;
              setStatus('success');
              setTimeout(() => router.push('/onboarding'), 1500);
              return;
            }
          }
          setStatus('error');
        }
      } catch {
        setStatus('error');
      }
    };

    handleCallback();
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F0F2F5] p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-sm">
        {status === 'loading' && (
          <>
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#25D366]" />
            <h2 className="mt-4 text-lg font-bold text-[#111B21]">Confirmando tu cuenta...</h2>
            <p className="mt-1 text-sm text-[#667781]">Solo un momento</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#DCF8C6]">
              <CheckCircle2 className="h-8 w-8 text-[#25D366]" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#111B21]">¡Cuenta confirmada!</h2>
            <p className="mt-1 text-sm text-[#667781]">Redirigiendo al dashboard...</p>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#111B21]">Error de confirmación</h2>
            <p className="mt-1 text-sm text-[#667781]">El enlace puede haber expirado</p>
            <button onClick={() => router.push('/signup')}
              className="mt-4 rounded-xl bg-[#25D366] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#128C7E]">
              Intentar de nuevo
            </button>
          </>
        )}
      </div>
    </div>
  );
}
