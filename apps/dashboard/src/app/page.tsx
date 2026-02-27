import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Bot,
  BarChart3,
  PhoneForwarded,
  QrCode,
  Settings2,
  Rocket,
  ArrowRight,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Loomi | El agente de ventas que nunca duerme',
  description:
    'Arquitectura serverless con razonamiento chain-of-thought, análisis de sentimiento en tiempo real, y memoria contextual persistente.',
  openGraph: {
    title: 'Loomi | El agente de ventas que nunca duerme',
    description: 'Arquitectura serverless con razonamiento chain-of-thought y memoria contextual.',
    locale: 'es_MX',
    type: 'website',
  },
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0C0C0C] text-[#FAFAFA] font-sans">
      {/* ── NAV ──────────────────────────────────────────── */}
      <nav className="fixed top-0 z-50 w-full border-b border-[#2A2A2A] bg-[#0C0C0C]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 h-16">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#FF5F56]" />
            <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
            <div className="w-3 h-3 rounded-full bg-[#27C93F]" />
            <span className="font-mono font-semibold text-lg text-[#FAFAFA] ml-2">loomi_</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-[#8A8A8A] hover:text-[#FAFAFA] transition-colors">
              Iniciar sesión
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-[#FAFAFA] px-5 py-2.5 text-sm font-medium text-[#0C0C0C] transition-all hover:opacity-90"
            >
              Empezar gratis
            </Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ──────────────────────────────────────────── */}
      <section className="relative pt-32 pb-24 md:pt-48 md:pb-32 overflow-hidden">
        {/* Grid background */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(#FAFAFA 1px, transparent 1px), linear-gradient(90deg, #FAFAFA 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0C0C0C] via-transparent to-[#0C0C0C]" />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 text-center">
          {/* Badge */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-[#161616] border border-[#2A2A2A] px-4 py-2 text-sm text-[#8A8A8A]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#27C93F]" />
            Disponible para México y LATAM
          </div>

          <h1 className="text-7xl sm:text-8xl md:text-9xl font-black tracking-tighter text-[#FAFAFA] mb-6">
            LOOMI<span className="text-[#27C93F] animate-blink">_</span>
          </h1>

          <p className="mx-auto max-w-2xl text-xl lg:text-2xl text-[#8A8A8A] mb-10">
            Agente AI para WhatsApp que vende 24/7
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/signup"
              className="group flex items-center gap-2 rounded-lg bg-[#FAFAFA] px-8 py-4 text-base font-medium text-[#0C0C0C] shadow-lg transition-all hover:opacity-90"
            >
              Empezar gratis
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/demo"
              className="flex items-center gap-2 rounded-lg border border-[#2A2A2A] px-8 py-4 text-base font-medium text-[#FAFAFA] transition-colors hover:bg-[#161616] hover:border-[#3A3A3A]"
            >
              Ver demo
            </Link>
          </div>

          <p className="mt-8 text-sm text-[#8A8A8A]">
            Setup en 5 minutos · Sin tarjeta
          </p>
        </div>
      </section>

      {/* ── STATS ──────────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="border-t border-dashed border-[#2A2A2A]" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#2A2A2A] rounded-2xl overflow-hidden my-16">
          {[
            { value: '0.8s', label: 'respuesta' },
            { value: '100%', label: 'leads atendidos' },
            { value: '3x', label: 'más demos' },
            { value: '-78%', label: 'no-shows' },
          ].map((stat) => (
            <div key={stat.label} className="bg-[#0C0C0C] p-8 lg:p-12 text-center">
              <span className="text-5xl sm:text-6xl font-black text-[#FAFAFA]">{stat.value}</span>
              <p className="text-[#8A8A8A] text-sm mt-2">{stat.label}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-dashed border-[#2A2A2A]" />
      </section>

      {/* ── FEATURES ──────────────────────────────────────── */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <p className="text-[#8A8A8A] text-sm mb-6 font-mono">features_</p>
          <h2 className="text-5xl sm:text-6xl font-black text-[#FAFAFA] mb-6">
            Todo lo que necesitas
          </h2>
          <p className="text-xl text-[#8A8A8A] max-w-2xl mb-16">
            Un agente inteligente que trabaja mientras tú descansas.
          </p>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Bot,
                title: 'Respuestas inteligentes',
                desc: 'IA que entiende a tus clientes y responde como un vendedor experto',
                metric: '+340% engagement',
              },
              {
                icon: BarChart3,
                title: 'Calificación automática',
                desc: 'Cada conversación genera un lead score. Enfócate en los que importan',
                metric: '2x conversion rate',
              },
              {
                icon: PhoneForwarded,
                title: 'Handoff inteligente',
                desc: 'Cuando el cliente necesita un humano, te avisamos por WhatsApp y email',
                metric: '<30s response time',
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="p-6 rounded-2xl border border-[#2A2A2A] bg-[#161616] hover:border-[#3A3A3A] transition-all"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#1E1E1E] border border-[#2A2A2A] flex items-center justify-center mb-4">
                  <feature.icon className="w-7 h-7 text-[#FAFAFA]" />
                </div>
                <h3 className="text-xl font-bold text-[#FAFAFA] mb-2">{feature.title}</h3>
                <p className="text-sm text-[#8A8A8A] mb-4">{feature.desc}</p>
                <div className="font-mono text-[#27C93F] text-sm font-semibold">{feature.metric}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4"><div className="border-t border-dashed border-[#2A2A2A]" /></div>

      {/* ── HOW IT WORKS ──────────────────────────────────── */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <p className="text-[#8A8A8A] text-sm mb-6 font-mono">proceso_</p>
          <h2 className="text-5xl sm:text-6xl font-black text-[#FAFAFA] mb-16">
            Listo en 3 pasos
          </h2>

          <div className="space-y-20">
            {[
              {
                num: '01',
                icon: QrCode,
                title: 'Conecta tu WhatsApp',
                desc: 'Escanea un código QR y listo. Sin APIs, sin verificaciones',
                fn: 'connectWhatsApp()',
              },
              {
                num: '02',
                icon: Settings2,
                title: 'Configura tu agente',
                desc: 'Describe tu negocio y productos. La IA aprende en minutos',
                fn: 'generateReasoning()',
              },
              {
                num: '03',
                icon: Rocket,
                title: 'Empieza a vender',
                desc: 'Loomi responde, califica y agenda demos automáticamente',
                fn: 'schedule()',
              },
            ].map((step) => (
              <div key={step.num} className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                <div>
                  <span className="text-[80px] lg:text-[120px] font-black text-[#161616] font-mono leading-none">{step.num}</span>
                  <p className="text-[#8A8A8A] font-mono text-sm mb-2">{step.fn}</p>
                  <h3 className="text-3xl sm:text-4xl font-bold text-[#FAFAFA] mb-4">{step.title}</h3>
                  <p className="text-xl text-[#8A8A8A]">{step.desc}</p>
                </div>
                <div className="rounded-2xl border border-[#2A2A2A] bg-[#161616] overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#2A2A2A] bg-[#1E1E1E] flex items-center gap-2">
                    <div className="flex gap-2">
                      <div className="w-3 h-3 rounded-full bg-[#FF5F56]" />
                      <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
                      <div className="w-3 h-3 rounded-full bg-[#27C93F]" />
                    </div>
                    <span className="text-xs text-[#8A8A8A] font-mono ml-2">{step.fn}</span>
                  </div>
                  <div className="p-8 flex items-center justify-center h-48">
                    <step.icon className="w-16 h-16 text-[#2A2A2A]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4"><div className="border-t border-dashed border-[#2A2A2A]" /></div>

      {/* ── CTA FINAL ────────────────────────────────────── */}
      <section className="py-32 sm:py-48">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 text-center">
          <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black text-[#FAFAFA] mb-6">
            Empieza a vender más hoy
          </h2>
          <p className="text-xl text-[#8A8A8A] mb-10">
            Sin tarjeta de crédito. Cancela cuando quieras.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/signup"
              className="group flex items-center gap-2 rounded-lg bg-[#FAFAFA] px-8 py-4 text-base font-medium text-[#0C0C0C] shadow-lg transition-all hover:opacity-90"
            >
              Empezar gratis
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="https://api.whatsapp.com/send?phone=529849800629"
              target="_blank"
              className="flex items-center gap-2 rounded-lg border border-[#2A2A2A] px-8 py-4 text-base font-medium text-[#FAFAFA] transition-colors hover:bg-[#161616] hover:border-[#3A3A3A]"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#27C93F]">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              WhatsApp
            </Link>
          </div>
          <p className="mt-6 text-sm text-[#8A8A8A]">200+ empresas confían en Loomi</p>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────── */}
      <footer className="border-t border-[#2A2A2A] py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex flex-col items-center gap-6 md:flex-row md:justify-between">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#FF5F56]" />
              <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
              <div className="w-3 h-3 rounded-full bg-[#27C93F]" />
              <span className="font-mono font-semibold text-lg text-[#FAFAFA] ml-2">loomi_</span>
            </div>
            <div className="flex gap-6 text-sm text-[#8A8A8A]">
              <Link href="/login" className="hover:text-[#FAFAFA] transition-colors">Iniciar sesión</Link>
              <Link href="/signup" className="hover:text-[#FAFAFA] transition-colors">Registrarse</Link>
              <Link href="/demo" className="hover:text-[#FAFAFA] transition-colors">Demo</Link>
            </div>
          </div>
          <div className="mt-8 text-center">
            <p className="text-sm text-[#8A8A8A]">© {new Date().getFullYear()} loomi by anthana · made with ♥ in méxico</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
