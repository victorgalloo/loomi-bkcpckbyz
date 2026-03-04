'use client';

import { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api';
import { Shield, Users, ChevronDown, Power, PowerOff, Clock, Building2, Trash2 } from 'lucide-react';

interface Account {
  id: string;
  name: string;
  slug: string;
  plan: string;
  trial_ends_at: string | null;
  created_at: string;
  trialActive: boolean;
  trialExpired: boolean;
  daysRemaining: number | null;
  profiles: { id: string; full_name: string; role: string; created_at: string }[];
  agent_configs: { business_name: string; industry: string | null }[];
  whatsapp_sessions: { status: string; phone_number: string | null; last_connected_at: string | null }[];
}

export default function AdminPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [expandedOrg, setExpandedOrg] = useState<string | null>(null);

  const fetchAccounts = useCallback(async () => {
    try {
      const data = await api.get<{ accounts: Account[] }>('/api/admin/accounts');
      setAccounts(data.accounts);
      setError(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAccounts(); }, [fetchAccounts]);

  const doAction = async (orgId: string, action: string, body?: object) => {
    setActionLoading(`${orgId}:${action}`);
    try {
      await api.post(`/api/admin/accounts/${orgId}/${action}`, body);
      await fetchAccounts();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error';
      alert(msg);
    } finally {
      setActionLoading(null);
    }
  };

  const doDelete = async (acc: Account) => {
    const name = acc.agent_configs?.[0]?.business_name || acc.name;
    if (!confirm(`¿Eliminar "${name}" y TODOS sus datos? Esta acción no se puede deshacer.`)) return;
    if (!confirm(`¿Estás seguro? Se eliminarán conversaciones, leads, mensajes y toda la configuración de "${name}".`)) return;
    setActionLoading(`${acc.id}:delete`);
    try {
      await api.delete(`/api/admin/accounts/${acc.id}`);
      await fetchAccounts();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error';
      alert(msg);
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (acc: Account) => {
    if (acc.plan === 'pro') return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-accent-green/15 text-accent-green">Pro</span>;
    if (acc.plan === 'enterprise') return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-info/15 text-info">Enterprise</span>;
    if (acc.trialExpired) return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-error/15 text-error">Trial expirado</span>;
    if (acc.trialActive) return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-warning/15 text-warning">{acc.daysRemaining}d restantes</span>;
    return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-surface-2 text-muted">Free</span>;
  };

  const getWhatsAppStatus = (acc: Account) => {
    const ws = acc.whatsapp_sessions?.[0];
    if (!ws) return <span className="text-xs text-muted">Sin WhatsApp</span>;
    const colors: Record<string, string> = { connected: 'text-accent-green', disconnected: 'text-error', connecting: 'text-warning', qr_pending: 'text-warning' };
    return <span className={`text-xs font-medium ${colors[ws.status] || 'text-muted'}`}>{ws.status} {ws.phone_number && `· ${ws.phone_number}`}</span>;
  };

  if (error) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="text-center">
          <Shield className="mx-auto mb-3 h-12 w-12 text-error" />
          <h2 className="text-lg font-semibold text-foreground mb-1">Acceso denegado</h2>
          <p className="text-sm text-muted">{error}</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent-green border-t-transparent" />
      </div>
    );
  }

  const totalAccounts = accounts.length;
  const activeAccounts = accounts.filter(a => a.plan !== 'free' || a.trialActive).length;
  const expiredAccounts = accounts.filter(a => a.trialExpired).length;

  return (
    <div className="h-full overflow-y-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Shield className="h-5 w-5 text-accent-green" />
          <h1 className="text-xl font-bold text-foreground">Admin Panel</h1>
        </div>
        <p className="text-sm text-muted">Gestionar cuentas registradas en Loomi</p>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-background p-4">
          <div className="flex items-center gap-2 text-muted mb-1">
            <Users className="h-4 w-4" />
            <span className="text-xs">Total cuentas</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{totalAccounts}</p>
        </div>
        <div className="rounded-xl border border-border bg-background p-4">
          <div className="flex items-center gap-2 text-accent-green mb-1">
            <Power className="h-4 w-4" />
            <span className="text-xs">Activas</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{activeAccounts}</p>
        </div>
        <div className="rounded-xl border border-border bg-background p-4">
          <div className="flex items-center gap-2 text-error mb-1">
            <PowerOff className="h-4 w-4" />
            <span className="text-xs">Trial expirado</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{expiredAccounts}</p>
        </div>
      </div>

      {/* Accounts table */}
      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-surface text-left">
              <th className="px-4 py-3 text-xs font-medium text-muted uppercase tracking-wider">Empresa</th>
              <th className="px-4 py-3 text-xs font-medium text-muted uppercase tracking-wider hidden sm:table-cell">Usuarios</th>
              <th className="px-4 py-3 text-xs font-medium text-muted uppercase tracking-wider hidden md:table-cell">WhatsApp</th>
              <th className="px-4 py-3 text-xs font-medium text-muted uppercase tracking-wider">Estado</th>
              <th className="px-4 py-3 text-xs font-medium text-muted uppercase tracking-wider">Registro</th>
              <th className="px-4 py-3 text-xs font-medium text-muted uppercase tracking-wider text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map(acc => (
              <>
                <tr
                  key={acc.id}
                  className="border-b border-border hover:bg-surface/50 transition-colors cursor-pointer"
                  onClick={() => setExpandedOrg(expandedOrg === acc.id ? null : acc.id)}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <ChevronDown className={`h-3 w-3 text-muted transition-transform ${expandedOrg === acc.id ? 'rotate-0' : '-rotate-90'}`} />
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {acc.agent_configs?.[0]?.business_name || acc.name}
                        </p>
                        <p className="text-xs text-muted">{acc.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="text-sm text-foreground">{acc.profiles?.length || 0}</span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">{getWhatsAppStatus(acc)}</td>
                  <td className="px-4 py-3">{getStatusBadge(acc)}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-muted">{new Date(acc.created_at).toLocaleDateString('es-MX')}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1" onClick={e => e.stopPropagation()}>
                      {(acc.plan === 'free') ? (
                        <button
                          onClick={() => doAction(acc.id, 'activate')}
                          disabled={actionLoading === `${acc.id}:activate`}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-accent-green text-white hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                          {actionLoading === `${acc.id}:activate` ? '...' : 'Activar'}
                        </button>
                      ) : (
                        <button
                          onClick={() => { if (confirm(`¿Desactivar ${acc.name}?`)) doAction(acc.id, 'deactivate'); }}
                          disabled={actionLoading === `${acc.id}:deactivate`}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-error/10 text-error hover:bg-error/20 transition-colors disabled:opacity-50"
                        >
                          {actionLoading === `${acc.id}:deactivate` ? '...' : 'Desactivar'}
                        </button>
                      )}
                      {acc.plan === 'free' && (
                        <button
                          onClick={() => {
                            const days = prompt('¿Cuántos días extender?', '14');
                            if (days) doAction(acc.id, 'extend-trial', { days: parseInt(days) });
                          }}
                          disabled={!!actionLoading}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-surface-2 text-foreground hover:bg-border transition-colors disabled:opacity-50"
                        >
                          <Clock className="h-3 w-3 inline mr-1" />
                          Extender
                        </button>
                      )}
                      <button
                        onClick={() => doDelete(acc)}
                        disabled={!!actionLoading}
                        className="px-2 py-1 rounded-lg text-xs font-medium text-error hover:bg-error/10 transition-colors disabled:opacity-50"
                        title="Eliminar cuenta"
                      >
                        {actionLoading === `${acc.id}:delete` ? '...' : <Trash2 className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </td>
                </tr>
                {expandedOrg === acc.id && (
                  <tr key={`${acc.id}-detail`} className="border-b border-border bg-surface/30">
                    <td colSpan={6} className="px-8 py-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-xs text-muted uppercase tracking-wider mb-2">Usuarios</p>
                          {acc.profiles?.map(p => (
                            <div key={p.id} className="flex items-center gap-2 mb-1">
                              <div className="w-6 h-6 rounded-full bg-surface-2 flex items-center justify-center text-xs font-medium">
                                {(p.full_name?.[0] || '?').toUpperCase()}
                              </div>
                              <span className="text-foreground">{p.full_name || 'Sin nombre'}</span>
                              <span className="text-xs text-muted">({p.role})</span>
                            </div>
                          ))}
                          {(!acc.profiles || acc.profiles.length === 0) && <p className="text-muted text-xs">Sin usuarios</p>}
                        </div>
                        <div>
                          <p className="text-xs text-muted uppercase tracking-wider mb-2">Detalles</p>
                          <div className="space-y-1 text-xs">
                            <p><span className="text-muted">Plan:</span> <span className="text-foreground font-medium">{acc.plan}</span></p>
                            <p><span className="text-muted">Trial hasta:</span> <span className="text-foreground">{acc.trial_ends_at ? new Date(acc.trial_ends_at).toLocaleString('es-MX') : 'N/A'}</span></p>
                            <p><span className="text-muted">Industria:</span> <span className="text-foreground">{acc.agent_configs?.[0]?.industry || 'No especificada'}</span></p>
                            <p><span className="text-muted">Org ID:</span> <span className="text-foreground font-mono">{acc.id.slice(0, 8)}</span></p>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
        {accounts.length === 0 && (
          <div className="py-12 text-center">
            <Building2 className="mx-auto mb-3 h-10 w-10 text-muted" />
            <p className="text-sm text-muted">No hay cuentas registradas</p>
          </div>
        )}
      </div>
    </div>
  );
}
