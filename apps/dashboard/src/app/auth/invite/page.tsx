'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { api } from '@/lib/api';
import { Loader2, CheckCircle2, XCircle, Users } from 'lucide-react';

export default function InvitePage() {
  return <Suspense><InviteContent /></Suspense>;
}

function InviteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'checking' | 'login_needed' | 'accepting' | 'success' | 'error'>('checking');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!token) { setStatus('error'); setErrorMsg('Token de invitación no válido'); return; }

    const tryAccept = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setStatus('login_needed');
        return;
      }

      setStatus('accepting');
      try {
        await api.post('/api/team/invites/accept', { token });
        setStatus('success');
        setTimeout(() => router.push('/inbox'), 2000);
      } catch (err: any) {
        setStatus('error');
        setErrorMsg(err.message || 'Invitación no válida o expirada');
      }
    };

    tryAccept();
  }, [token, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F0F2F5] p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-sm">
        {status === 'checking' || status === 'accepting' ? (
          <>
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#25D366]" />
            <h2 className="mt-4 text-lg font-bold text-[#111B21]">Procesando invitación...</h2>
          </>
        ) : status === 'login_needed' ? (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#25D366]/10 mb-4">
              <Users className="h-8 w-8 text-[#25D366]" />
            </div>
            <h2 className="text-lg font-bold text-[#111B21]">Invitación de equipo</h2>
            <p className="mt-2 text-sm text-[#667781]">Inicia sesión o crea una cuenta para unirte al equipo</p>
            <div className="mt-6 space-y-2">
              <button onClick={() => router.push(`/login?next=/auth/invite?token=${token}`)}
                className="w-full rounded-xl bg-[#25D366] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#128C7E]">
                Iniciar sesión
              </button>
              <button onClick={() => router.push(`/signup?next=/auth/invite?token=${token}`)}
                className="w-full rounded-xl border border-wa-border px-6 py-2.5 text-sm font-semibold text-wa-text-secondary hover:bg-wa-hover">
                Crear cuenta
              </button>
            </div>
          </>
        ) : status === 'success' ? (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#DCF8C6]">
              <CheckCircle2 className="h-8 w-8 text-[#25D366]" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#111B21]">¡Te uniste al equipo!</h2>
            <p className="mt-1 text-sm text-[#667781]">Redirigiendo al dashboard...</p>
          </>
        ) : (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#111B21]">Invitación no válida</h2>
            <p className="mt-1 text-sm text-[#667781]">{errorMsg}</p>
            <button onClick={() => router.push('/login')}
              className="mt-4 rounded-xl bg-[#25D366] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#128C7E]">
              Ir a iniciar sesión
            </button>
          </>
        )}
      </div>
    </div>
  );
}
