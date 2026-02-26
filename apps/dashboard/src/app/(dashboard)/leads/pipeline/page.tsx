'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, GripVertical } from 'lucide-react';
import { Header } from '@/components/shared/Header';
import { api } from '@/lib/api';

interface Lead {
  id: string;
  name: string | null;
  phone_number: string;
  company: string | null;
  score: number;
  status: string;
}

const COLUMNS = [
  { status: 'new', label: 'Nuevo', color: 'bg-blue-50 border-blue-200', badge: 'bg-blue-500' },
  { status: 'qualified', label: 'Calificado', color: 'bg-green-50 border-green-200', badge: 'bg-green-500' },
  { status: 'contacted', label: 'Contactado', color: 'bg-yellow-50 border-yellow-200', badge: 'bg-yellow-500' },
  { status: 'demo_scheduled', label: 'Demo Agendada', color: 'bg-purple-50 border-purple-200', badge: 'bg-purple-500' },
  { status: 'converted', label: 'Convertido', color: 'bg-emerald-50 border-emerald-200', badge: 'bg-emerald-500' },
  { status: 'lost', label: 'Perdido', color: 'bg-red-50 border-red-200', badge: 'bg-red-500' },
];

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 60 ? 'bg-green-100 text-green-700' : score >= 30 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700';
  return <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${color}`}>{score}</span>;
}

export default function PipelinePage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [dragId, setDragId] = useState<string | null>(null);

  useEffect(() => {
    api.get<{ data: Lead[] }>('/api/leads')
      .then(res => setLeads(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDragStart = useCallback((e: React.DragEvent, leadId: string) => {
    e.dataTransfer.setData('text/plain', leadId);
    setDragId(leadId);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent, newStatus: string) => {
    e.preventDefault();
    const leadId = e.dataTransfer.getData('text/plain');
    setDragId(null);
    if (!leadId) return;

    // Optimistic update
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status: newStatus } : l));
    try {
      await api.patch(`/api/leads/${leadId}`, { status: newStatus });
    } catch {
      // Revert on error
      api.get<{ data: Lead[] }>('/api/leads').then(res => setLeads(res.data));
    }
  }, []);

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  return (
    <div className="flex h-full flex-col">
      <Header title="Pipeline de Leads">
        <Link href="/leads" className="text-xs text-[#25D366] hover:underline font-medium">
          ← Vista tabla
        </Link>
      </Header>

      <div className="flex-1 overflow-x-auto p-4">
        {loading ? (
          <div className="flex gap-4">
            {COLUMNS.map(c => (
              <div key={c.status} className="w-64 shrink-0 animate-pulse rounded-xl bg-gray-100 h-96" />
            ))}
          </div>
        ) : (
          <div className="flex gap-4 min-h-[calc(100vh-180px)]">
            {COLUMNS.map(col => {
              const colLeads = leads.filter(l => l.status === col.status);
              return (
                <div
                  key={col.status}
                  className={`w-64 shrink-0 rounded-xl border ${col.color} p-3 flex flex-col`}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, col.status)}
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-semibold text-wa-text-primary uppercase tracking-wider">{col.label}</h3>
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white ${col.badge}`}>
                      {colLeads.length}
                    </span>
                  </div>

                  {/* Cards */}
                  <div className="space-y-2 flex-1">
                    {colLeads.map(lead => (
                      <Link
                        key={lead.id}
                        href={`/leads/${lead.id}`}
                        draggable
                        onDragStart={(e) => handleDragStart(e, lead.id)}
                        className={`block rounded-lg border border-white/80 bg-white p-3 shadow-sm cursor-grab active:cursor-grabbing transition-opacity hover:shadow-md ${
                          dragId === lead.id ? 'opacity-50' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-wa-text-primary truncate">
                              {lead.name || lead.phone_number}
                            </p>
                            {lead.company && (
                              <p className="text-xs text-wa-text-secondary truncate">{lead.company}</p>
                            )}
                            {lead.name && (
                              <p className="text-[10px] text-wa-text-secondary mt-0.5">{lead.phone_number}</p>
                            )}
                          </div>
                          <ScoreBadge score={lead.score} />
                        </div>
                      </Link>
                    ))}
                    {colLeads.length === 0 && (
                      <div className="flex items-center justify-center h-20 rounded-lg border-2 border-dashed border-gray-200 text-xs text-gray-400">
                        Arrastra leads aquí
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
