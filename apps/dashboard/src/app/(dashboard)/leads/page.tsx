'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { Header } from '@/components/shared/Header';
import { LeadTable } from '@/components/leads/LeadTable';
import { useLeads } from '@/hooks/useLeads';
import { Select, SelectItem } from '@/components/ui/select';

const statusOptions = [
  { value: 'all', label: 'Todos' },
  { value: 'new', label: 'Nuevos' },
  { value: 'qualified', label: 'Calificados' },
  { value: 'contacted', label: 'Contactados' },
  { value: 'demo_scheduled', label: 'Demo agendada' },
  { value: 'converted', label: 'Convertidos' },
  { value: 'lost', label: 'Perdidos' },
];

export default function LeadsPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const { leads, loading, updateLead } = useLeads(statusFilter, search);

  return (
    <div className="flex h-full flex-col">
      <Header title="Leads">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-wa-border bg-white px-3 py-1.5">
            <Search className="h-4 w-4 text-wa-text-secondary" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar lead..."
              className="bg-transparent text-sm text-wa-text-primary placeholder:text-wa-text-secondary focus:outline-none"
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={setStatusFilter}
            className="w-40"
          >
            {statusOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </Select>
        </div>
      </Header>

      <div className="flex-1 overflow-y-auto p-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-wa-green border-t-transparent" />
          </div>
        ) : (
          <LeadTable
            leads={leads}
            onStatusChange={(id, status) => updateLead(id, { status: status as never })}
          />
        )}
      </div>
    </div>
  );
}
