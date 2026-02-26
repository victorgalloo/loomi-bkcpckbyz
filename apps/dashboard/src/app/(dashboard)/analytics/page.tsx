'use client';

import { useEffect, useState } from 'react';
import { MessageSquare, Users, PhoneForwarded, Target } from 'lucide-react';
import { Header } from '@/components/shared/Header';
import { api } from '@/lib/api';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';

interface Analytics {
  total_conversations: number;
  active_conversations: number;
  total_leads: number;
  qualified_leads: number;
  total_handoffs: number;
  handoff_rate: number;
  avg_lead_score: number;
  conversations_by_day: { date: string; count: number }[];
  leads_by_status: { status: string; count: number }[];
}

const STATUS_LABELS: Record<string, string> = {
  new: 'Nuevo', qualified: 'Calificado', contacted: 'Contactado',
  demo_scheduled: 'Demo', converted: 'Convertido', lost: 'Perdido',
};

const COLORS = ['#25D366', '#128C7E', '#075E54', '#34B7F1', '#ECE5DD', '#DC3545'];

function StatCard({ icon: Icon, label, value, suffix }: { icon: any; label: string; value: number | string; suffix?: string }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-wa-border bg-white p-4 shadow-sm">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366]/10">
        <Icon className="h-6 w-6 text-[#25D366]" />
      </div>
      <div>
        <p className="text-2xl font-bold text-wa-text-primary">{value}{suffix}</p>
        <p className="text-sm text-wa-text-secondary">{label}</p>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return <div className="h-24 animate-pulse rounded-xl bg-gray-200" />;
}

function SkeletonChart() {
  return <div className="h-[300px] animate-pulse rounded-xl bg-gray-200" />;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<Analytics>('/api/analytics')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex h-full flex-col">
      <Header title="Analíticas" />

      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {loading ? (
            <>
              <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
            </>
          ) : (
            <>
              <StatCard icon={MessageSquare} label="Conversaciones" value={data?.total_conversations ?? 0} />
              <StatCard icon={Users} label="Leads" value={data?.total_leads ?? 0} />
              <StatCard icon={PhoneForwarded} label="Tasa Handoff" value={data?.handoff_rate ?? 0} suffix="%" />
              <StatCard icon={Target} label="Score Promedio" value={data?.avg_lead_score ?? 0} />
            </>
          )}
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Conversations by Day */}
          <div className="rounded-xl border border-wa-border bg-white p-4 shadow-sm">
            <h3 className="mb-4 text-sm font-semibold text-wa-text-primary">Conversaciones últimos 30 días</h3>
            {loading ? <SkeletonChart /> : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data?.conversations_by_day ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => d.slice(5)} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#25D366" strokeWidth={2} dot={{ fill: '#25D366', r: 3 }} name="Conversaciones" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Leads by Status */}
          <div className="rounded-xl border border-wa-border bg-white p-4 shadow-sm">
            <h3 className="mb-4 text-sm font-semibold text-wa-text-primary">Leads por estado</h3>
            {loading ? <SkeletonChart /> : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={(data?.leads_by_status ?? []).map(d => ({ ...d, label: STATUS_LABELS[d.status] || d.status }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#25D366" radius={[4, 4, 0, 0]} name="Leads" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
