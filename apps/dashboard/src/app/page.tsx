import type { Metadata } from 'next';
import Link from 'next/link';
import { LandingNav } from '@/components/landing/LandingNav';
import { LandingHero } from '@/components/landing/LandingHero';
import { LandingFeatures } from '@/components/landing/LandingFeatures';
import { LandingHowItWorks } from '@/components/landing/LandingHowItWorks';
import { LandingStats } from '@/components/landing/LandingStats';
import { LandingCTA } from '@/components/landing/LandingCTA';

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
      <LandingNav />

      <LandingHero />

      <LandingStats />

      <LandingFeatures />

      <div className="max-w-5xl mx-auto px-4"><div className="border-t border-dashed border-[#2A2A2A]" /></div>

      <LandingHowItWorks />

      <div className="max-w-5xl mx-auto px-4"><div className="border-t border-dashed border-[#2A2A2A]" /></div>

      <LandingCTA />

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
