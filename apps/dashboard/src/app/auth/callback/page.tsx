'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';

export default function AuthCallbackPage() {
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Confirmando tu cuenta...');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const hash = window.location.hash;
        if (hash) {
          const params = new URLSearchParams(hash.substring(1));
          const accessToken = params.get('access_token');
          const refreshToken = params.get('refresh_token');
          const type = params.get('type');

          if (accessToken && refreshToken) {
            const { error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            if (error) throw error;

            setStatus('success');
            if (type === 'recovery') {
              setMessage('Redirigiendo para cambiar tu contraseña...');
              setTimeout(() => router.push('/auth/reset-password'), 1000);
            } else {
              setMessage('¡Cuenta confirmada! Redirigiendo...');
              setTimeout(() => router.push('/inbox'), 1500);
            }
            return;
          }
        }

        // Fallback: check if session already exists
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setStatus('success');
          setMessage('¡Sesión activa! Redirigiendo...');
          setTimeout(() => router.push('/inbox'), 1000);
        } else {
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
            <h2 className="mt-4 text-lg font-bold text-[#111B21]">{message}</h2>
            <p className="mt-1 text-sm text-[#667781]">Solo un momento</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#DCF8C6]">
              <CheckCircle2 className="h-8 w-8 text-[#25D366]" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#111B21]">{message}</h2>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#111B21]">Error de confirmación</h2>
            <p className="mt-1 text-sm text-[#667781]">El enlace puede haber expirado o ya fue usado</p>
            <div className="mt-4 space-y-2">
              <button onClick={() => router.push('/login')}
                className="w-full rounded-xl bg-[#25D366] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#128C7E]">
                Ir a iniciar sesión
              </button>
              <button onClick={() => router.push('/signup')}
                className="w-full rounded-xl border border-wa-border px-6 py-2.5 text-sm font-semibold text-wa-text-secondary hover:bg-wa-hover">
                Crear nueva cuenta
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
