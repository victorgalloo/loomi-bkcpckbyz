'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { MessageSquare, Loader2, Mail, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const { signUp, signInWithGoogle } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);

    try {
      await signUp(email, password, fullName);
      setConfirmationSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear la cuenta');
    } finally {
      setLoading(false);
    }
  };

  if (confirmationSent) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-wa-hover p-4">
        <div className="w-full max-w-sm">
          <div className="rounded-xl border border-wa-border bg-white p-8 shadow-sm text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#DCF8C6]">
              <Mail className="h-8 w-8 text-[#075E54]" />
            </div>
            <h2 className="text-xl font-bold text-wa-text-primary">Revisa tu correo</h2>
            <p className="mt-2 text-sm text-wa-text-secondary leading-relaxed">
              Enviamos un enlace de confirmación a
            </p>
            <p className="mt-1 font-semibold text-wa-text-primary">{email}</p>

            <div className="mt-6 rounded-xl bg-[#F0F2F5] p-4">
              <div className="flex items-start gap-3 text-left">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#25D366]" />
                <div>
                  <p className="text-sm font-medium text-wa-text-primary">Haz clic en el enlace del correo</p>
                  <p className="mt-0.5 text-xs text-wa-text-secondary">
                    Esto confirma tu cuenta y te redirige automáticamente al dashboard
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs text-wa-text-secondary">
              ¿No lo ves? Revisa tu carpeta de <strong>spam</strong> o correo no deseado
            </p>

            <div className="mt-6 space-y-2">
              <Link href="/login">
                <Button variant="outline" className="w-full">
                  Ya confirmé, iniciar sesión →
                </Button>
              </Link>
              <button
                onClick={() => setConfirmationSent(false)}
                className="text-sm text-wa-teal hover:underline"
              >
                Usar otro correo
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-wa-hover p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-wa-green">
            <MessageSquare className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-wa-text-primary">Loomi</h1>
          <p className="mt-1 text-sm text-wa-text-secondary">
            Crea tu cuenta para empezar
          </p>
        </div>

        <div className="rounded-xl border border-wa-border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-center text-lg font-semibold text-wa-text-primary">
            Crear cuenta
          </h2>

          {/* Google OAuth */}
          <button
            onClick={() => signInWithGoogle()}
            className="mb-4 flex w-full items-center justify-center gap-3 rounded-lg border border-wa-border bg-white py-2.5 text-sm font-medium text-wa-text-primary transition-colors hover:bg-wa-hover"
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continuar con Google
          </button>

          <div className="mb-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-wa-border" />
            <span className="text-xs text-wa-text-secondary">o con email</span>
            <div className="h-px flex-1 bg-wa-border" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Nombre completo</Label>
              <Input
                id="name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Tu nombre"
                required
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="email">Correo electrónico</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@empresa.com"
                required
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="password">Contraseña</Label>
              <div className="relative mt-1.5">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  required
                  className="pr-10"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-wa-text-secondary">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}

            <Button type="submit" disabled={loading} className="w-full" size="lg">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Crear cuenta
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-wa-text-secondary">
            ¿Ya tienes cuenta?{' '}
            <Link href="/login" className="font-medium text-wa-teal hover:underline">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
