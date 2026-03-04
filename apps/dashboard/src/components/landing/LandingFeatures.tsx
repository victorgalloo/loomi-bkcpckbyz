'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Brain, Calendar, RefreshCw, Target, Users, TrendingUp } from 'lucide-react';

const FEATURES = [
  {
    icon: Brain,
    title: 'reasoning()',
    subtitle: 'Piensa antes de responder',
    description: 'Chain-of-thought reasoning analiza cada mensaje. Entiende intención, detecta objeciones y personaliza la respuesta.',
    tech: 'generateReasoning()',
  },
  {
    icon: Calendar,
    title: 'schedule()',
    subtitle: 'Agenda sin intervención',
    description: 'Detecta interés, ofrece horarios disponibles y agenda demos automáticamente. Sin intervención humana.',
    tech: 'Cal.com API',
  },
  {
    icon: RefreshCw,
    title: 'followUp()',
    subtitle: 'Nunca pierde un lead',
    description: 'Secuencias automatizadas: recordatorios pre-demo, seguimiento post-demo y re-engagement de leads fríos.',
    tech: 'checkStaleConversations()',
  },
  {
    icon: Target,
    title: 'sentiment()',
    subtitle: 'Lee emociones',
    description: 'Analiza el tono en tiempo real. Adapta las respuestas para leads frustrados, escépticos o entusiasmados.',
    tech: 'detectSentiment()',
  },
  {
    icon: Users,
    title: 'pipeline()',
    subtitle: 'CRM integrado',
    description: 'Pipeline visual tipo Kanban. Ve cada lead, en qué etapa está, historial completo y contexto centralizado.',
    tech: 'Built-in CRM',
  },
  {
    icon: TrendingUp,
    title: 'track()',
    subtitle: 'Métricas en tiempo real',
    description: 'Analytics de conversaciones, tasa de handoff, tiempo de respuesta y funnel de conversión en un solo lugar.',
    tech: 'analytics()',
  },
];

function FeatureRow({ feature, index }: { feature: typeof FEATURES[0]; index: number }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });

  const opacity = useTransform(scrollYProgress, [0, 0.5], [0, 1]);
  const xLeft  = useTransform(scrollYProgress, [0, 0.5], [-80, 0]);
  const xRight = useTransform(scrollYProgress, [0, 0.5], [80, 0]);

  const isEven = index % 2 === 0;

  return (
    <motion.div
      ref={ref}
      style={{ opacity }}
      className="min-h-[40vh] flex items-center py-16 border-b border-[#2A2A2A]/50 last:border-0"
    >
      <div className="w-full grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">

        {/* Number + icon */}
        <motion.div
          style={{ x: isEven ? xLeft : xRight }}
          className={`flex items-center gap-8 ${!isEven ? 'lg:order-2 lg:justify-end' : ''}`}
        >
          <span className="text-[100px] lg:text-[140px] font-black leading-none font-mono select-none text-[#161616]">
            {String(index + 1).padStart(2, '0')}
          </span>
          <div className="w-20 h-20 rounded-2xl bg-[#161616] border border-[#2A2A2A] flex items-center justify-center shrink-0">
            <feature.icon className="w-10 h-10 text-[#FAFAFA]" />
          </div>
        </motion.div>

        {/* Text */}
        <motion.div
          style={{ x: isEven ? xRight : xLeft }}
          className={!isEven ? 'lg:order-1 lg:text-right' : ''}
        >
          <p className="text-[#8A8A8A] font-mono text-sm mb-2">{feature.tech}</p>
          <h3 className="text-4xl sm:text-5xl font-bold text-[#FAFAFA] mb-3">
            .{feature.title}
          </h3>
          <p className="text-xl text-[#8A8A8A] mb-4">{feature.subtitle}</p>
          <p className="text-[#8A8A8A] leading-relaxed max-w-lg text-base">
            {feature.description}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}

export function LandingFeatures() {
  return (
    <section id="features" className="py-24 px-4 sm:px-6 bg-[#0C0C0C]">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="text-center mb-24">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-[#8A8A8A] text-sm font-mono mb-4"
          >
            features_
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-5xl sm:text-6xl lg:text-7xl font-black text-[#FAFAFA] mb-6"
          >
            No es un chatbot básico
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-xl text-[#8A8A8A] max-w-2xl mx-auto"
          >
            Cada feature maximiza conversiones, no solo responde preguntas.
          </motion.p>
        </div>

        {/* Feature rows */}
        {FEATURES.map((feature, index) => (
          <FeatureRow key={feature.title} feature={feature} index={index} />
        ))}
      </div>
    </section>
  );
}
