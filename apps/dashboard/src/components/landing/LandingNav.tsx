'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#proceso', label: 'Proceso' },
  { href: '#precios', label: 'Precios' },
];

export function LandingNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#0C0C0C]/95 backdrop-blur-xl border-b border-[#2A2A2A]'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#FF5F56]" />
              <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
              <div className="w-3 h-3 rounded-full bg-[#27C93F]" />
            </div>
            <span className="font-mono font-semibold text-lg text-[#FAFAFA] ml-1">loomi_</span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="relative text-[#8A8A8A] hover:text-[#FAFAFA] transition-colors text-sm group"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-[#FAFAFA] transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </div>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-[#8A8A8A] hover:text-[#FAFAFA] transition-colors"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/demo"
              className="flex items-center gap-2 rounded-lg border border-[#2A2A2A] px-4 py-2 text-sm font-medium text-[#FAFAFA] transition-colors hover:bg-[#161616] hover:border-[#3A3A3A]"
            >
              <MessageCircle className="w-4 h-4" />
              Demo
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-[#FAFAFA] px-5 py-2 text-sm font-medium text-[#0C0C0C] transition-all hover:opacity-90"
            >
              Empezar gratis
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-[#FAFAFA]"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Menu"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[#161616] border-t border-[#2A2A2A]"
          >
            <div className="px-4 py-4 space-y-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block text-[#8A8A8A] hover:text-[#FAFAFA] text-base py-2 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-3 border-t border-[#2A2A2A] space-y-2">
                <Link
                  href="/login"
                  className="block w-full text-center rounded-lg border border-[#2A2A2A] px-4 py-2.5 text-sm font-medium text-[#FAFAFA] hover:bg-[#1E1E1E] transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/demo"
                  className="flex items-center justify-center gap-2 w-full rounded-lg border border-[#2A2A2A] px-4 py-2.5 text-sm font-medium text-[#FAFAFA] hover:bg-[#161616] transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <MessageCircle className="w-4 h-4" />
                  Demo
                </Link>
                <Link
                  href="/signup"
                  className="block w-full text-center rounded-lg bg-[#FAFAFA] px-4 py-2.5 text-sm font-medium text-[#0C0C0C] hover:opacity-90 transition-all"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Empezar gratis
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
