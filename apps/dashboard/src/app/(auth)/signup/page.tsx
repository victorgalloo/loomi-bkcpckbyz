'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { MessageSquare, Loader2, Mail, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function SignupPage() {
  return <Suspense><SignupContent /></Suspense>;
}

function SignupContent() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const { signUp, signInWithGoogle } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get('next') ?? undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);

    try {
      await signUp(email, password, fullName, next);
      setConfirmationSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear la cuenta');
    } finally {
      setLoading(false);
    }
  };

  if (confirmationSent) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface p-4">
        <div className="w-full max-w-sm">
          <div className="rounded-xl border border-border bg-background p-8 shadow-sm text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-foreground">
              <Mail className="h-8 w-8 text-surface-2" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Revisa tu correo</h2>
            <p className="mt-2 text-sm text-muted leading-relaxed">
              Enviamos un enlace de confirmación a
            </p>
            <p className="mt-1 font-semibold text-foreground">{email}</p>

            <div className="mt-6 rounded-xl bg-surface p-4">
              <div className="flex items-start gap-3 text-left">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-green" />
                <div>
                  <p className="text-sm font-medium text-foreground">Haz clic en el enlace del correo</p>
                  <p className="mt-0.5 text-xs text-muted">
                    Esto confirma tu cuenta y te redirige automáticamente al dashboard
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs text-muted">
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
                className="text-sm text-accent-green hover:underline"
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
    <div className="flex min-h-screen items-center justify-center bg-surface p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent-green">
            <MessageSquare className="h-7 w-7 text-background" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Loomi</h1>
          <p className="mt-1 text-sm text-muted">
            Crea tu cuenta para empezar
          </p>
        </div>

        <div className="rounded-xl border border-border bg-background p-6 shadow-sm">
          <h2 className="mb-4 text-center text-lg font-semibold text-foreground">
            Crear cuenta
          </h2>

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
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-error">{error}</p>
            )}

            <Button type="submit" disabled={loading} className="w-full" size="lg">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Crear cuenta
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-muted">
            ¿Ya tienes cuenta?{' '}
            <Link href="/login" className="font-medium text-accent-green hover:underline">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
