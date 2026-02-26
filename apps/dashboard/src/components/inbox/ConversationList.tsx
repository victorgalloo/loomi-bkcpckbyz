'use client';

import { useState, useMemo } from 'react';
import { Search, MessageSquare } from 'lucide-react';
import { cn, formatRelativeTime, getInitials, truncate } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';

interface Conversation {
  id: string;
  phone_number: string;
  contact_name: string | null;
  status: 'active' | 'handoff' | 'resolved' | 'archived';
  last_message_at: string;
  last_message?: {
    content: string;
    role: string;
  };
  unread_count?: number;
}

const filters = [
  { key: 'all', label: 'Todos' },
  { key: 'active', label: 'Activas' },
  { key: 'handoff', label: 'Handoff' },
  { key: 'resolved', label: 'Resueltas' },
] as const;

interface ConversationListProps {
  conversations: Conversation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  filter: string;
  onFilterChange: (filter: string) => void;
}

export function ConversationList({
  conversations,
  selectedId,
  onSelect,
  filter,
  onFilterChange,
}: ConversationListProps) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search) return conversations;
    const q = search.toLowerCase();
    return conversations.filter(
      (c) =>
        (c.contact_name ?? '').toLowerCase().includes(q) ||
        c.phone_number.includes(q)
    );
  }, [conversations, search]);

  return (
    <div className="flex h-full w-full flex-col border-r border-wa-border bg-white">
      {/* Header */}
      <div className="flex h-14 items-center justify-between bg-wa-hover px-4">
        <h2 className="text-lg font-semibold text-wa-text-primary">Chats</h2>
      </div>

      {/* Search */}
      <div className="px-3 py-2">
        <div className="flex items-center gap-3 rounded-lg bg-wa-hover px-3 py-1.5">
          <Search className="h-4 w-4 text-wa-text-secondary" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar o empezar un chat nuevo"
            className="flex-1 bg-transparent text-sm text-wa-text-primary placeholder:text-wa-text-secondary focus:outline-none"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-1.5 px-3 pb-2">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => onFilterChange(f.key)}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium transition-colors',
              filter === f.key
                ? 'bg-wa-green/10 text-wa-dark-header'
                : 'bg-wa-hover text-wa-text-secondary hover:bg-wa-border'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Conversations */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-4">
              <MessageSquare className="h-8 w-8 text-green-500" />
            </div>
            <p className="text-[15px] font-semibold text-wa-text-primary mb-1">Sin conversaciones</p>
            <p className="text-sm text-wa-text-secondary">Conecta tu WhatsApp y empieza a recibir mensajes</p>
          </div>
        ) : (
          filtered.map((conversation) => (
            <button
              key={conversation.id}
              onClick={() => onSelect(conversation.id)}
              className={cn(
                'flex w-full items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-wa-hover',
                selectedId === conversation.id && 'bg-wa-hover'
              )}
            >
              <Avatar size="lg">
                {getInitials(conversation.contact_name)}
              </Avatar>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="truncate text-[15px] font-medium text-wa-text-primary">
                    {conversation.contact_name || conversation.phone_number}
                  </span>
                  <span className={cn(
                    'text-xs',
                    (conversation.unread_count ?? 0) > 0 ? 'text-wa-green font-medium' : 'text-wa-text-secondary'
                  )}>
                    {formatRelativeTime(conversation.last_message_at)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <p className="truncate text-sm text-wa-text-secondary">
                    {conversation.last_message
                      ? truncate(conversation.last_message.content, 55)
                      : 'Sin mensajes'}
                  </p>
                  {(conversation.unread_count ?? 0) > 0 && (
                    <span className="ml-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-wa-green px-1 text-[11px] font-bold text-white">
                      {conversation.unread_count}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
