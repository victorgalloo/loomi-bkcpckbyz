'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Kanban,
  MessageSquare,
  Send,
  Settings2,
  FileText,
  BookOpen,
  Plug,
  BarChart3,
  Phone,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeft,
  X,
  Shield,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useIsSuperadmin } from '@/hooks/useAdmin';
import { useUserRole } from './AuthGuard';
import { cn } from '@/lib/utils';

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  /** Which roles can see this item. Defaults to all roles. */
  roles?: Array<'admin' | 'agent' | 'viewer'>;
};

type NavSection = {
  label?: string;
  items: NavItem[];
};

const sections: NavSection[] = [
  {
    items: [
      { href: '/inbox', label: 'Overview', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Monitorear',
    items: [
      { href: '/leads/pipeline', label: 'Pipeline', icon: Kanban },
      { href: '/inbox', label: 'Inbox', icon: MessageSquare },
      { href: '/broadcast', label: 'Broadcasts', icon: Send, roles: ['admin'] },
    ],
  },
  {
    label: 'Configurar',
    items: [
      { href: '/settings', label: 'Setup', icon: Settings2, roles: ['admin'] },
      { href: '/handoff', label: 'Handoff', icon: FileText, roles: ['admin', 'agent'] },
      { href: '/leads', label: 'Leads', icon: BookOpen },
    ],
  },
  {
    label: 'Configuración',
    items: [
      { href: '/analytics', label: 'Analytics', icon: BarChart3 },
      { href: '/calendar', label: 'Calendario', icon: Phone },
      { href: '/test', label: 'Pruebas', icon: Settings, roles: ['admin', 'agent'] },
    ],
  },
];

const allItems = sections.flatMap(s => s.items);

export function Sidebar({ mobile, onClose }: { mobile?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const { signOut, user } = useAuth();
  const isSuperadmin = useIsSuperadmin();
  const { role } = useUserRole();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (!mobile) {
      const saved = localStorage.getItem('loomi-sidebar-collapsed');
      if (saved === 'true') setCollapsed(true);
    }
  }, [mobile]);

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem('loomi-sidebar-collapsed', String(next));
  };

  const activeItem = allItems.find(
    item => pathname === item.href || pathname?.startsWith(item.href + '/')
  );

  const width = collapsed ? 64 : 240;

  const content = (
    <aside
      className={cn(
        'flex h-screen flex-col bg-background border-r border-border transition-all duration-200',
        mobile ? 'w-[240px]' : ''
      )}
      style={mobile ? undefined : { width }}
    >
      {/* Header */}
      <div className="flex h-14 items-center gap-2 border-b border-border px-4">
        <div className="flex items-center gap-1.5">
          <div className={cn('rounded-full bg-terminal-red', collapsed ? 'w-2 h-2' : 'w-2.5 h-2.5')} />
          <div className={cn('rounded-full bg-terminal-yellow', collapsed ? 'w-2 h-2' : 'w-2.5 h-2.5')} />
          <div className={cn('rounded-full bg-terminal-green', collapsed ? 'w-2 h-2' : 'w-2.5 h-2.5')} />
        </div>
        {!collapsed && (
          <span className="font-mono font-semibold text-sm text-foreground ml-1.5">loomi_</span>
        )}
        {!mobile && (
          <button
            onClick={toggleCollapse}
            className="ml-auto text-muted hover:text-foreground transition-colors"
          >
            {collapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        )}
        {mobile && onClose && (
          <button onClick={onClose} className="ml-auto text-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {sections.map((section, si) => {
          const visibleItems = section.items.filter(item => !item.roles || item.roles.includes(role));
          if (visibleItems.length === 0) return null;
          return (
            <div key={si} className={si > 0 ? 'mt-4' : ''}>
              {section.label && !collapsed && (
                <p className="text-[11px] uppercase tracking-widest text-muted px-3 mb-2">
                  {section.label}
                </p>
              )}
              <div className="space-y-0.5">
                {visibleItems.map(item => {
                  const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={mobile ? onClose : undefined}
                      className={cn(
                        'relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors',
                        isActive
                          ? 'text-foreground font-medium'
                          : 'text-muted hover:text-foreground hover:bg-surface'
                      )}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="sidebar-active"
                          className="absolute inset-0 bg-surface-2 rounded-xl"
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        />
                      )}
                      <item.icon className="relative z-10 h-4 w-4 shrink-0" />
                      {!collapsed && (
                        <span className="relative z-10 truncate">{item.label}</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Admin link */}
      {isSuperadmin && (
        <div className="border-t border-border px-2 py-2">
          <Link
            href="/admin"
            onClick={mobile ? onClose : undefined}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors',
              pathname === '/admin'
                ? 'text-foreground font-medium bg-surface-2'
                : 'text-muted hover:text-foreground hover:bg-surface'
            )}
          >
            <Shield className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="truncate">Admin</span>}
          </Link>
        </div>
      )}

      {/* WhatsApp Status */}
      <div className="border-t border-border px-3 py-2">
        {!collapsed ? (
          <div className="flex items-center gap-2 px-1">
            <div className="w-2 h-2 rounded-full bg-terminal-green" />
            <span className="text-xs text-muted">Conectado</span>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-2 h-2 rounded-full bg-terminal-green" />
          </div>
        )}
      </div>

      {/* User */}
      <div className="border-t border-border p-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-2 border border-border text-xs font-medium text-foreground">
            {(user?.user_metadata?.full_name?.[0] || user?.email?.[0] || 'U').toUpperCase()}
          </div>
          {!collapsed && (
            <>
              <span className="text-sm font-medium text-foreground truncate flex-1">
                {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Usuario'}
              </span>
              <button
                onClick={() => { if (!confirm('¿Cerrar sesión?')) return; signOut(); }}
                className="text-muted hover:text-terminal-red transition-colors"
                title="Cerrar sesión"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );

  if (mobile) {
    return content;
  }

  return content;
}

export function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="fixed top-0 left-0 z-50 h-full"
          >
            <Sidebar mobile onClose={onClose} />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
