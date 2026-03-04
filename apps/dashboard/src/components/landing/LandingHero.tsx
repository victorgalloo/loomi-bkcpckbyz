'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, MessageCircle, ChevronDown } from 'lucide-react';

const FLOATING_SHAPES = [
  { size: 6,  x: '15%', y: '20%', delay: 0,   duration: 7  },
  { size: 4,  x: '80%', y: '15%', delay: 1,   duration: 9  },
  { size: 8,  x: '10%', y: '70%', delay: 2,   duration: 8  },
  { size: 5,  x: '85%', y: '65%', delay: 0.5, duration: 10 },
  { size: 3,  x: '50%', y: '85%', delay: 1.5, duration: 6  },
  { size: 7,  x: '70%', y: '40%', delay: 3,   duration: 11 },
];

const CHAT_MESSAGES = [
  { role: 'user',  text: 'Hola, vi su anuncio. ¿Qué hace su plataforma?' },
  { role: 'agent', text: '¡Hola! 👋 Automatizamos ventas por WhatsApp con IA. ¿Cuántos leads recibes al mes?' },
  { role: 'user',  text: 'Unos 200, pero solo atendemos la mitad' },
  { role: 'agent', text: 'Con Loomi puedes atender el 100% en <1s. ¿Te agendo una demo de 15 min?' },
];

function ChatDemo() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.9, duration: 0.6 }}
      className="w-full max-w-sm mx-auto"
    >
      <div className="rounded-2xl border border-[#2A2A2A] bg-[#161616] overflow-hidden">
        {/* Terminal header */}
        <div className="px-4 py-3 border-b border-[#2A2A2A] bg-[#1E1E1E] flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#FF5F56]" />
            <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
            <div className="w-3 h-3 rounded-full bg-[#27C93F]" />
          </div>
          <span className="text-xs text-[#8A8A8A] font-mono ml-2">whatsapp_demo</span>
        </div>

        {/* Messages */}
        <div className="p-4 space-y-3">
          {CHAT_MESSAGES.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 + i * 0.35 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#FAFAFA] text-[#0C0C0C]'
                    : 'bg-[#1E1E1E] text-[#FAFAFA] border border-[#2A2A2A]'
                }`}
              >
                {msg.text}
              </div>
            </motion.div>
          ))}

          {/* Typing indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.8 }}
            className="flex justify-start"
          >
            <div className="bg-[#1E1E1E] border border-[#2A2A2A] px-4 py-3 rounded-2xl flex items-center gap-1.5">
              {[0, 0.2, 0.4].map((d, i) => (
                <motion.span
                  key={i}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1, repeat: Infinity, delay: d }}
                  className="w-2 h-2 rounded-full bg-[#27C93F]"
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

export function LandingHero() {
  return (
    <section className="relative min-h-screen flex flex-col justify-center items-center overflow-hidden bg-[#0C0C0C]">
      {/* Grid background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(#FAFAFA 1px, transparent 1px), linear-gradient(90deg, #FAFAFA 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#0C0C0C] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0C0C0C] to-transparent" />
      </div>

      {/* Floating shapes */}
      {FLOATING_SHAPES.map((shape, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: shape.size * 4,
            height: shape.size * 4,
            left: shape.x,
            top: shape.y,
            background: 'rgba(250,250,250,0.05)',
          }}
          animate={{ y: [0, -20, 0], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: shape.duration, repeat: Infinity, delay: shape.delay, ease: 'easeInOut' }}
        />
      ))}

      {/* Main content */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 py-32 grid lg:grid-cols-2 gap-16 items-center">

        {/* Left: text + CTAs */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left">

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-[#161616] border border-[#2A2A2A] px-4 py-2 text-sm text-[#8A8A8A]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#27C93F]" />
              Disponible para México y LATAM
            </div>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.8, ease: 'easeOut' }}
            className="text-7xl sm:text-8xl lg:text-9xl font-black tracking-tighter text-[#FAFAFA] mb-6"
          >
            LOOMI<span className="animate-blink text-[#27C93F]">_</span>
          </motion.h1>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-xl lg:text-2xl text-[#8A8A8A] mb-10 max-w-md"
          >
            Agente AI para WhatsApp que vende 24/7
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link
              href="/signup"
              className="group relative overflow-hidden flex items-center justify-center gap-2 rounded-lg bg-[#FAFAFA] px-8 py-4 text-base font-medium text-[#0C0C0C] shadow-lg transition-all hover:opacity-90"
            >
              <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              Empezar gratis
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="https://api.whatsapp.com/send?phone=529849800629"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-lg border border-[#2A2A2A] px-8 py-4 text-base font-medium text-[#FAFAFA] transition-colors hover:bg-[#161616] hover:border-[#3A3A3A]"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </motion.div>

          {/* Trust */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-8 flex flex-col items-center lg:items-start gap-1"
          >
            <p className="text-sm text-[#8A8A8A]">Setup en 5 minutos · Sin tarjeta</p>
            <p className="text-xs text-[#8A8A8A]/60">200+ empresas confían en Loomi</p>
          </motion.div>
        </div>

        {/* Right: chat demo */}
        <div className="hidden lg:block">
          <ChatDemo />
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="text-[#8A8A8A]/50"
        >
          <ChevronDown className="w-5 h-5" />
        </motion.div>
      </motion.div>
    </section>
  );
}
