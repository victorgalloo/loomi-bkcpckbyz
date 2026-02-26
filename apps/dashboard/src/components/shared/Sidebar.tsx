'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  MessageSquare,
  Users,
  PhoneForwarded,
  Settings,
  FlaskConical,
  BarChart3,
  Megaphone,
  CalendarDays,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/inbox', label: 'Inbox', icon: MessageSquare },
  { href: '/leads', label: 'Leads', icon: Users },
  { href: '/handoff', label: 'Handoff', icon: PhoneForwarded },
  { href: '/analytics', label: 'Analíticas', icon: BarChart3 },
  { href: '/calendar', label: 'Calendario', icon: CalendarDays },
  { href: '/broadcast', label: 'Difusión', icon: Megaphone },
  { href: '/test', label: 'Pruebas', icon: FlaskConical },
  { href: '/settings', label: 'Ajustes', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { signOut } = useAuth();

  return (
    <aside className="flex h-screen w-[68px] flex-col items-center bg-wa-dark-header py-4">
      <div className="mb-8 flex h-10 w-10 items-center justify-center rounded-full bg-wa-green">
        <span className="text-lg font-bold text-white">L</span>
      </div>

      <nav className="flex flex-1 flex-col items-center gap-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={cn(
                'flex h-12 w-12 items-center justify-center rounded-xl transition-colors',
                isActive
                  ? 'bg-wa-teal text-white'
                  : 'text-white/60 hover:bg-white/10 hover:text-white'
              )}
            >
              <item.icon className="h-5 w-5" />
            </Link>
          );
        })}
      </nav>

      <button
        onClick={() => { if (!confirm('¿Seguro que quieres cerrar sesión?')) return; signOut(); }}
        title="Cerrar sesión"
        className="flex h-12 w-12 items-center justify-center rounded-xl text-white/60 transition-colors hover:bg-white/10 hover:text-white"
      >
        <LogOut className="h-5 w-5" />
      </button>
    </aside>
  );
}
