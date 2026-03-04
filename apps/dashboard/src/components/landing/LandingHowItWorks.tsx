'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const STEPS = [
  {
    number: '01',
    title: 'Lead escribe',
    detail: '"Vi su anuncio, ¿cuánto cuesta?"',
  },
  {
    number: '02',
    title: 'Loomi responde',
    detail: '0.8s · califica · personaliza',
  },
  {
    number: '03',
    title: 'Agenda demo',
    detail: 'Confirmación automática · sin intervención',
  },
  {
    number: '04',
    title: 'Tú cierras',
    detail: 'Lead preparado · contexto completo',
  },
];

function StepItem({ step, isLast }: { step: typeof STEPS[0]; isLast: boolean }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });

  const opacity  = useTransform(scrollYProgress, [0, 0.5, 1], [0.3, 1, 1]);
  const xNumber  = useTransform(scrollYProgress, [0, 0.5], [-50, 0]);
  const xContent = useTransform(scrollYProgress, [0, 0.5], [30, 0]);

  return (
    <motion.div ref={ref} style={{ opacity }} className="relative pb-20 last:pb-0">
      {/* Connecting line */}
      {!isLast && (
        <div className="absolute left-[52px] lg:left-[68px] top-28 bottom-0 w-px bg-[#2A2A2A]" />
      )}

      <div className="flex gap-8 lg:gap-16 items-start">
        {/* Number */}
        <motion.div style={{ x: xNumber }} className="shrink-0">
          <span className="text-[80px] lg:text-[120px] font-black leading-none font-mono block text-[#161616]">
            {step.number}
          </span>
        </motion.div>

        {/* Content */}
        <motion.div style={{ x: xContent }} className="pt-4 lg:pt-8">
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#FAFAFA] mb-4">
            {step.title}
          </h3>
          <span className="inline-block text-base text-[#8A8A8A] px-4 py-2 bg-[#161616] rounded-full border border-[#2A2A2A]">
            {step.detail}
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
}

export function LandingHowItWorks() {
  return (
    <section id="proceso" className="py-32 sm:py-48 px-4 sm:px-6 bg-[#0C0C0C] overflow-hidden">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-24"
        >
          <p className="text-[#8A8A8A] text-sm font-mono mb-4">proceso_</p>
          <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black text-[#FAFAFA] mb-6">
            De "hola" a demo
          </h2>
          <p className="text-xl text-[#8A8A8A]">
            Sin que toques el teléfono
          </p>
        </motion.div>

        {/* Steps */}
        <div className="relative">
          {STEPS.map((step, index) => (
            <StepItem key={step.number} step={step} isLast={index === STEPS.length - 1} />
          ))}
        </div>
      </div>
    </section>
  );
}
