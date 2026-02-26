'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Loader2, Phone, Mail, Building2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';

interface Lead {
  id: string;
  name: string | null;
  phone_number: string;
  email: string | null;
  company: string | null;
  score: number;
  status: string;
  notes: string | null;
  conversation_id: string | null;
  created_at: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
}

const statusLabels: Record<string, string> = {
  new: 'Nuevo', qualified: 'Calificado', contacted: 'Contactado',
  demo_scheduled: 'Demo Agendada', converted: 'Convertido', lost: 'Perdido',
};

const statusColors: Record<string, string> = {
  new: 'bg-blue-100 text-blue-800', qualified: 'bg-green-100 text-green-800',
  contacted: 'bg-yellow-100 text-yellow-800', demo_scheduled: 'bg-purple-100 text-purple-800',
  converted: 'bg-emerald-100 text-emerald-800', lost: 'bg-red-100 text-red-800',
};

function ScoreCircle({ score }: { score: number }) {
  const color = score >= 60 ? '#25D366' : score >= 30 ? '#F59E0B' : '#EF4444';
  const pct = Math.min(100, Math.max(0, score));
  const r = 36, circ = 2 * Math.PI * r, offset = circ - (pct / 100) * circ;
  return (
    <div className="relative flex h-24 w-24 items-center justify-center">
      <svg className="absolute -rotate-90" width="96" height="96">
        <circle cx="48" cy="48" r={r} stroke="#E5E7EB" strokeWidth="6" fill="none" />
        <circle cx="48" cy="48" r={r} stroke={color} strokeWidth="6" fill="none"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" />
      </svg>
      <span className="text-2xl font-bold" style={{ color }}>{score}</span>
    </div>
  );
}

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [lead, setLead] = useState<Lead | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      api.get<Lead>(`/api/leads/${id}`),
    ]).then(([l]) => {
      setLead(l);
      setNotes(l.notes || '');
      if (l.conversation_id) {
        api.get<{ messages: Message[] }>(`/api/conversations/${l.conversation_id}`)
          .then(conv => setMessages(conv.messages || []))
          .catch(() => {});
      }
    }).catch(() => router.push('/leads'))
      .finally(() => setLoading(false));
  }, [id, router]);

  const handleSaveNotes = useCallback(async () => {
    if (!id) return;
    setSaving(true);
    try {
      await api.patch(`/api/leads/${id}`, { notes });
    } catch {} finally { setSaving(false); }
  }, [id, notes]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#25D366] border-t-transparent" />
      </div>
    );
  }

  if (!lead) return null;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-wa-border bg-white px-4 py-3">
        <Link href="/leads" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-wa-hover">
          <ArrowLeft className="h-5 w-5 text-wa-text-secondary" />
        </Link>
        <div>
          <h1 className="text-lg font-semibold text-wa-text-primary">{lead.name || lead.phone_number}</h1>
          <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[lead.status] || 'bg-gray-100 text-gray-800'}`}>
            {statusLabels[lead.status] || lead.status}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Lead Info */}
          <div className="rounded-xl border border-wa-border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-wa-text-primary">Información</h3>
              <ScoreCircle score={lead.score} />
            </div>
            <div className="space-y-3">
              {lead.name && (
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-wa-text-secondary" />
                  <span className="text-wa-text-primary">{lead.name}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-wa-text-secondary" />
                <span className="text-wa-text-primary">{lead.phone_number}</span>
              </div>
              {lead.email && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-wa-text-secondary" />
                  <span className="text-wa-text-primary">{lead.email}</span>
                </div>
              )}
              {lead.company && (
                <div className="flex items-center gap-2 text-sm">
                  <Building2 className="h-4 w-4 text-wa-text-secondary" />
                  <span className="text-wa-text-primary">{lead.company}</span>
                </div>
              )}
              <p className="text-xs text-wa-text-secondary pt-2">
                Creado: {new Date(lead.created_at).toLocaleDateString('es-MX')}
              </p>
            </div>
          </div>

          {/* Notes */}
          <div className="rounded-xl border border-wa-border bg-white p-5 shadow-sm lg:col-span-2">
            <h3 className="mb-3 text-sm font-semibold text-wa-text-primary">Notas</h3>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Agrega notas sobre este lead..."
              rows={5}
              className="resize-none text-sm"
            />
            <Button size="sm" onClick={handleSaveNotes} disabled={saving} className="mt-3">
              {saving ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Save className="mr-1.5 h-4 w-4" />}
              Guardar notas
            </Button>
          </div>
        </div>

        {/* Conversation Timeline */}
        {messages.length > 0 && (
          <div className="mt-6 rounded-xl border border-wa-border bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-semibold text-wa-text-primary">Conversación</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${
                    msg.role === 'user'
                      ? 'bg-white border border-wa-border text-wa-text-primary'
                      : 'bg-[#DCF8C6] text-wa-text-primary'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    <p className={`mt-1 text-[10px] text-right ${msg.role === 'user' ? 'text-gray-400' : 'text-[#6B8A6E]'}`}>
                      {new Date(msg.created_at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
