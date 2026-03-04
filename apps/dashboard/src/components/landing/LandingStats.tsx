'use client';

import { motion } from 'framer-motion';

const STATS = [
  { value: '0.8s', label: 'respuesta' },
  { value: '100%', label: 'leads atendidos' },
  { value: '3x', label: 'más demos' },
  { value: '-78%', label: 'no-shows' },
];

export function LandingStats() {
  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6">
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="border-t border-dashed border-[#2A2A2A] origin-left"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#2A2A2A] rounded-2xl overflow-hidden my-16">
        {STATS.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1, ease: 'easeOut' }}
            className="bg-[#0C0C0C] p-8 lg:p-12 text-center"
          >
            <span className="text-5xl sm:text-6xl font-black text-[#FAFAFA]">{stat.value}</span>
            <p className="text-[#8A8A8A] text-sm mt-2">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="border-t border-dashed border-[#2A2A2A] origin-left"
      />
    </section>
  );
}
