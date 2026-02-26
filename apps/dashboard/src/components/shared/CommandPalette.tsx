'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MessageSquare, Users, PhoneForwarded, BarChart3, Settings, Megaphone, FlaskConical, CalendarDays } from 'lucide-react';

const COMMANDS = [
  { label: 'Inbox', href: '/inbox', icon: MessageSquare, keywords: 'mensajes chat conversaciones' },
  { label: 'Leads', href: '/leads', icon: Users, keywords: 'contactos clientes prospectos' },
  { label: 'Pipeline', href: '/leads/pipeline', icon: Users, keywords: 'kanban embudo ventas' },
  { label: 'Handoff', href: '/handoff', icon: PhoneForwarded, keywords: 'transferir humano agente' },
  { label: 'Analíticas', href: '/analytics', icon: BarChart3, keywords: 'estadísticas métricas reportes' },
  { label: 'Calendario', href: '/calendar', icon: CalendarDays, keywords: 'citas agenda appointments demos' },
  { label: 'Difusión', href: '/broadcast', icon: Megaphone, keywords: 'broadcast masivo mensaje' },
  { label: 'Pruebas', href: '/test', icon: FlaskConical, keywords: 'demo test chat' },
  { label: 'Ajustes', href: '/settings', icon: Settings, keywords: 'configuración perfil whatsapp' },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(prev => !prev);
        setQuery('');
        setSelected(0);
      }
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const filtered = COMMANDS.filter(cmd => {
    const q = query.toLowerCase();
    return !q || cmd.label.toLowerCase().includes(q) || cmd.keywords.includes(q);
  });

  const go = useCallback((href: string) => {
    router.push(href);
    setOpen(false);
  }, [router]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, filtered.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)); }
    if (e.key === 'Enter' && filtered[selected]) go(filtered[selected].href);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh] bg-black/40" onClick={() => setOpen(false)}>
      <div className="w-full max-w-md rounded-xl border border-wa-border bg-white shadow-2xl dark:bg-[#1F2C34] dark:border-[#2A3942]" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-wa-border dark:border-[#2A3942] px-4 py-3">
          <Search className="h-5 w-5 text-wa-text-secondary" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => { setQuery(e.target.value); setSelected(0); }}
            onKeyDown={handleKeyDown}
            placeholder="Buscar página..."
            className="flex-1 bg-transparent text-sm outline-none text-wa-text-primary dark:text-white placeholder:text-wa-text-secondary"
          />
          <kbd className="hidden sm:block rounded bg-wa-surface dark:bg-[#2A3942] px-1.5 py-0.5 text-[10px] text-wa-text-secondary font-mono">ESC</kbd>
        </div>
        <div className="max-h-64 overflow-y-auto py-2">
          {filtered.map((cmd, i) => (
            <button
              key={cmd.href}
              onClick={() => go(cmd.href)}
              className={`flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                i === selected ? 'bg-[#25D366]/10 text-[#25D366]' : 'text-wa-text-primary dark:text-white hover:bg-wa-hover dark:hover:bg-[#2A3942]'
              }`}
            >
              <cmd.icon className="h-4 w-4" />
              {cmd.label}
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-wa-text-secondary">No se encontraron resultados</p>
          )}
        </div>
      </div>
    </div>
  );
}
