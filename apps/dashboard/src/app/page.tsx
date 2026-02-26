import type { Metadata } from 'next';
import Link from 'next/link';
import {
  MessageSquare,
  Bot,
  BarChart3,
  PhoneForwarded,
  QrCode,
  Settings2,
  Rocket,
  ArrowRight,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Loomi — Tu agente de ventas IA para WhatsApp',
  description:
    'Automatiza conversaciones, califica leads y cierra ventas 24/7. Sin configuración técnica. Prueba Loomi gratis para México y LATAM.',
  openGraph: {
    title: 'Loomi — Tu agente de ventas IA para WhatsApp',
    description: 'Automatiza conversaciones, califica leads y cierra ventas 24/7. Sin configuración técnica.',
    locale: 'es_MX',
    type: 'website',
  },
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white font-sans">
      {/* ── NAV ────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 z-50 w-full border-b border-gray-100 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-7 w-7 text-[#25D366]" />
            <span className="text-xl font-bold text-[#075E54]">Loomi</span>
          </div>
          <Link
            href="/signup"
            className="rounded-full bg-[#25D366] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#128C7E]"
          >
            Empezar gratis
          </Link>
        </div>
      </nav>

      {/* ── HERO ────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#075E54] via-[#128C7E] to-[#25D366] pb-24 pt-28 md:pb-32 md:pt-40">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-white/5" />

        <div className="relative mx-auto max-w-4xl px-4 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#DCF8C6]" />
            Disponible para México y LATAM
          </div>

          <h1 className="mb-6 text-4xl font-extrabold leading-tight tracking-tight text-white md:text-6xl">
            Tu agente de ventas IA
            <br className="hidden md:block" />
            <span className="text-[#DCF8C6]"> para WhatsApp</span>
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-lg text-white/85 md:text-xl">
            Automatiza conversaciones, califica leads y cierra ventas 24/7. Sin configuración técnica.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/signup"
              className="group flex items-center gap-2 rounded-full bg-[#25D366] px-8 py-4 text-base font-bold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:bg-[#128C7E] hover:shadow-xl"
            >
              Empezar gratis
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/demo"
              className="flex items-center gap-2 rounded-full border-2 border-white/60 px-8 py-4 text-base font-semibold text-white transition-colors duration-200 hover:bg-white/10"
            >
              Ver demo
            </Link>
          </div>

          <p className="mt-10 text-sm text-white/55">
            Sin tarjeta de crédito &middot; Configuración en 60 segundos
          </p>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────────────── */}
      <section className="bg-gray-50 py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 md:text-4xl">
              Todo lo que necesitas para vender más
            </h2>
            <p className="mt-3 text-base text-gray-500">
              Un agente inteligente que trabaja mientras tú descansas.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {/* Card 1 */}
            <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#25D366]/10">
                <Bot className="h-6 w-6 text-[#128C7E]" />
              </div>
              <h3 className="mb-2 text-xl font-bold text-gray-900">Respuestas inteligentes</h3>
              <p className="leading-relaxed text-gray-500">
                IA que entiende a tus clientes y responde como un vendedor experto
              </p>
            </div>

            {/* Card 2 */}
            <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#25D366]/10">
                <BarChart3 className="h-6 w-6 text-[#128C7E]" />
              </div>
              <h3 className="mb-2 text-xl font-bold text-gray-900">Calificación automática</h3>
              <p className="leading-relaxed text-gray-500">
                Cada conversación genera un lead score. Enfócate en los que más importan
              </p>
            </div>

            {/* Card 3 */}
            <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#25D366]/10">
                <PhoneForwarded className="h-6 w-6 text-[#128C7E]" />
              </div>
              <h3 className="mb-2 text-xl font-bold text-gray-900">Handoff inteligente</h3>
              <p className="leading-relaxed text-gray-500">
                Cuando el cliente necesita un humano, te avisamos por WhatsApp y email
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────────────── */}
      <section className="bg-white py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 md:text-4xl">Listo en 3 pasos</h2>
            <p className="mt-3 text-base text-gray-500">Sin código. Sin complicaciones. Solo resultados.</p>
          </div>

          <div className="grid gap-10 md:grid-cols-3">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#075E54] to-[#25D366] shadow-lg">
                  <QrCode className="h-8 w-8 text-white" />
                </div>
                <div className="absolute left-full top-1/2 hidden h-0.5 w-[calc(100%-4rem)] -translate-y-1/2 bg-gradient-to-r from-[#25D366]/60 to-transparent md:block" />
              </div>
              <span className="mb-1 text-xs font-bold uppercase tracking-widest text-[#25D366]">
                Paso 1
              </span>
              <h3 className="mb-2 text-lg font-bold text-gray-900">Conecta tu WhatsApp</h3>
              <p className="text-gray-500">Escanea un código QR y listo. Sin APIs, sin verificaciones</p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#075E54] to-[#25D366] shadow-lg">
                  <Settings2 className="h-8 w-8 text-white" />
                </div>
                <div className="absolute left-full top-1/2 hidden h-0.5 w-[calc(100%-4rem)] -translate-y-1/2 bg-gradient-to-r from-[#25D366]/60 to-transparent md:block" />
              </div>
              <span className="mb-1 text-xs font-bold uppercase tracking-widest text-[#25D366]">
                Paso 2
              </span>
              <h3 className="mb-2 text-lg font-bold text-gray-900">Configura tu agente</h3>
              <p className="text-gray-500">Describe tu negocio y productos. La IA aprende en minutos</p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center">
              <div className="mb-6">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#075E54] to-[#25D366] shadow-lg">
                  <Rocket className="h-8 w-8 text-white" />
                </div>
              </div>
              <span className="mb-1 text-xs font-bold uppercase tracking-widest text-[#25D366]">
                Paso 3
              </span>
              <h3 className="mb-2 text-lg font-bold text-gray-900">Empieza a vender</h3>
              <p className="text-gray-500">
                Loomi responde, califica y agenda demos automáticamente
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA FINAL ────────────────────────────────────────────────── */}
      <section className="bg-gradient-to-br from-[#075E54] to-[#128C7E] py-20 md:py-28">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <h2 className="mb-4 text-3xl font-extrabold text-white md:text-4xl">
            Empieza a vender más hoy
          </h2>
          <p className="mb-10 text-lg text-white/75">
            Sin tarjeta de crédito. Cancela cuando quieras.
          </p>
          <Link
            href="/signup"
            className="group inline-flex items-center gap-2 rounded-full bg-[#25D366] px-10 py-4 text-base font-bold text-white shadow-xl transition-all duration-200 hover:scale-105 hover:bg-white hover:text-[#075E54] hover:shadow-2xl"
          >
            Empezar gratis
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────────────── */}
      <footer className="border-t border-gray-100 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 md:flex-row md:justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-[#25D366]" />
            <span className="font-bold text-[#075E54]">Loomi</span>
          </div>
          <p className="text-sm text-gray-400">Hecho en México 🇲🇽 &middot; © 2026 Loomi</p>
          <div className="flex gap-4 text-sm text-gray-400">
            <Link href="/login" className="transition-colors hover:text-[#128C7E]">
              Iniciar sesión
            </Link>
            <Link href="/signup" className="transition-colors hover:text-[#128C7E]">
              Registrarse
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
