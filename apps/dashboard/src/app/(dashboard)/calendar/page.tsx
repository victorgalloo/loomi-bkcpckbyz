'use client';

import { useEffect, useState, useCallback } from 'react';
import { Calendar, Clock, Phone, User, ChevronLeft, ChevronRight, Check, X, RotateCcw } from 'lucide-react';
import { Header } from '@/components/shared/Header';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface Appointment {
  id: string;
  customer_name: string | null;
  customer_phone: string;
  customer_email: string | null;
  scheduled_at: string;
  duration_min: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show';
  notes: string | null;
  created_at: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: 'Pendiente', color: 'text-yellow-700', bg: 'bg-yellow-100' },
  confirmed: { label: 'Confirmada', color: 'text-green-700', bg: 'bg-green-100' },
  cancelled: { label: 'Cancelada', color: 'text-red-700', bg: 'bg-red-100' },
  completed: { label: 'Completada', color: 'text-blue-700', bg: 'bg-blue-100' },
  no_show: { label: 'No asistió', color: 'text-gray-700', bg: 'bg-gray-100' },
};

function getWeekDates(offset: number): Date[] {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - now.getDay() + 1 + offset * 7); // Monday
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

const HOURS = Array.from({ length: 13 }, (_, i) => i + 7); // 7:00 - 19:00

export default function CalendarPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [weekOffset, setWeekOffset] = useState(0);
  const [view, setView] = useState<'week' | 'list'>('list');

  const weekDates = getWeekDates(weekOffset);
  const from = weekDates[0].toISOString();
  const to = new Date(weekDates[6].getTime() + 24 * 60 * 60 * 1000).toISOString();

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ data: Appointment[] }>(`/api/calendar/appointments?from=${from}&to=${to}`);
      setAppointments(res.data);
    } catch {} finally { setLoading(false); }
  }, [from, to]);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.patch(`/api/calendar/appointments/${id}`, { status });
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: status as any } : a));
      toast.success('Cita actualizada');
    } catch { toast.error('Error'); }
  };

  const weekLabel = `${weekDates[0].toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })} - ${weekDates[6].toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}`;

  // Upcoming (sorted)
  const sorted = [...appointments].sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime());
  const upcoming = sorted.filter(a => ['pending', 'confirmed'].includes(a.status));
  const past = sorted.filter(a => !['pending', 'confirmed'].includes(a.status));

  return (
    <div className="flex h-full flex-col">
      <Header title="Calendario">
        <div className="flex items-center gap-2">
          <button onClick={() => setView('list')} className={`rounded-md px-2 py-1 text-xs font-medium ${view === 'list' ? 'bg-[#25D366]/10 text-[#25D366]' : 'text-wa-text-secondary hover:bg-wa-hover'}`}>Lista</button>
          <button onClick={() => setView('week')} className={`rounded-md px-2 py-1 text-xs font-medium ${view === 'week' ? 'bg-[#25D366]/10 text-[#25D366]' : 'text-wa-text-secondary hover:bg-wa-hover'}`}>Semana</button>
        </div>
      </Header>

      <div className="flex-1 overflow-y-auto">
        {/* Week nav */}
        <div className="flex items-center justify-between border-b border-wa-border bg-white px-4 py-2">
          <button onClick={() => setWeekOffset(w => w - 1)} className="rounded-full p-1 hover:bg-wa-hover">
            <ChevronLeft className="h-5 w-5 text-wa-text-secondary" />
          </button>
          <div className="text-center">
            <p className="text-sm font-semibold text-wa-text-primary">{weekLabel}</p>
            {weekOffset !== 0 && (
              <button onClick={() => setWeekOffset(0)} className="text-[10px] text-[#25D366] hover:underline">Hoy</button>
            )}
          </div>
          <button onClick={() => setWeekOffset(w => w + 1)} className="rounded-full p-1 hover:bg-wa-hover">
            <ChevronRight className="h-5 w-5 text-wa-text-secondary" />
          </button>
        </div>

        {view === 'list' ? (
          <div className="p-4 space-y-6">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <div key={i} className="h-20 animate-pulse rounded-xl bg-gray-100" />)}
              </div>
            ) : appointments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#25D366]/10 mb-4">
                  <Calendar className="h-8 w-8 text-[#25D366]" />
                </div>
                <p className="text-[15px] font-semibold text-wa-text-primary mb-1">Sin citas esta semana</p>
                <p className="text-sm text-wa-text-secondary">Las citas agendadas por el bot aparecerán aquí</p>
              </div>
            ) : (
              <>
                {upcoming.length > 0 && (
                  <div>
                    <h3 className="mb-3 text-xs font-semibold text-wa-text-secondary uppercase tracking-wider">Próximas</h3>
                    <div className="space-y-2">
                      {upcoming.map(appt => <AppointmentCard key={appt.id} appt={appt} onStatusChange={updateStatus} />)}
                    </div>
                  </div>
                )}
                {past.length > 0 && (
                  <div>
                    <h3 className="mb-3 text-xs font-semibold text-wa-text-secondary uppercase tracking-wider">Pasadas</h3>
                    <div className="space-y-2">
                      {past.map(appt => <AppointmentCard key={appt.id} appt={appt} onStatusChange={updateStatus} />)}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          /* Week view grid */
          <div className="overflow-x-auto">
            <div className="min-w-[700px]">
              {/* Day headers */}
              <div className="grid grid-cols-8 border-b border-wa-border bg-white">
                <div className="p-2" />
                {weekDates.map((d, i) => {
                  const isToday = d.toDateString() === new Date().toDateString();
                  return (
                    <div key={i} className={`p-2 text-center ${isToday ? 'bg-[#25D366]/5' : ''}`}>
                      <p className="text-[10px] text-wa-text-secondary">{d.toLocaleDateString('es-MX', { weekday: 'short' })}</p>
                      <p className={`text-sm font-semibold ${isToday ? 'text-[#25D366]' : 'text-wa-text-primary'}`}>{d.getDate()}</p>
                    </div>
                  );
                })}
              </div>
              {/* Time grid */}
              {HOURS.map(hour => (
                <div key={hour} className="grid grid-cols-8 border-b border-wa-border/50">
                  <div className="p-1 text-right pr-2 text-[10px] text-wa-text-secondary">{hour}:00</div>
                  {weekDates.map((d, i) => {
                    const dayAppts = appointments.filter(a => {
                      const ad = new Date(a.scheduled_at);
                      return ad.getDate() === d.getDate() && ad.getMonth() === d.getMonth() && ad.getHours() === hour;
                    });
                    return (
                      <div key={i} className="min-h-[40px] border-l border-wa-border/30 p-0.5">
                        {dayAppts.map(a => (
                          <div key={a.id} className="rounded bg-[#25D366]/20 px-1 py-0.5 text-[10px] text-[#075E54] truncate">
                            {a.customer_name || a.customer_phone.slice(-4)}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AppointmentCard({ appt, onStatusChange }: { appt: Appointment; onStatusChange: (id: string, status: string) => void }) {
  const date = new Date(appt.scheduled_at);
  const config = STATUS_CONFIG[appt.status] || STATUS_CONFIG.pending;
  const isPast = date < new Date();
  const isActive = ['pending', 'confirmed'].includes(appt.status);

  return (
    <div className="rounded-xl border border-wa-border bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${config.bg} ${config.color}`}>
              {config.label}
            </span>
            <span className="text-xs text-wa-text-secondary">
              {appt.duration_min} min
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-[#25D366]" />
            <span className="text-sm font-medium text-wa-text-primary">
              {date.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <Clock className="h-3.5 w-3.5 text-wa-text-secondary" />
            <span className="text-sm text-wa-text-secondary">
              {date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <div className="flex items-center gap-4 mt-1.5">
            {appt.customer_name && (
              <div className="flex items-center gap-1 text-xs text-wa-text-secondary">
                <User className="h-3 w-3" /> {appt.customer_name}
              </div>
            )}
            <div className="flex items-center gap-1 text-xs text-wa-text-secondary">
              <Phone className="h-3 w-3" /> {appt.customer_phone}
            </div>
          </div>
          {appt.notes && (
            <p className="mt-1.5 text-xs text-wa-text-secondary line-clamp-1">{appt.notes}</p>
          )}
        </div>

        {/* Actions */}
        {isActive && (
          <div className="flex gap-1 ml-2">
            <button
              onClick={() => onStatusChange(appt.id, 'completed')}
              className="rounded-lg bg-green-50 p-1.5 text-green-600 hover:bg-green-100"
              title="Completada"
            >
              <Check className="h-4 w-4" />
            </button>
            {isPast && (
              <button
                onClick={() => onStatusChange(appt.id, 'no_show')}
                className="rounded-lg bg-gray-50 p-1.5 text-gray-500 hover:bg-gray-100"
                title="No asistió"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={() => onStatusChange(appt.id, 'cancelled')}
              className="rounded-lg bg-red-50 p-1.5 text-red-500 hover:bg-red-100"
              title="Cancelar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
