'use client';

import { useEffect, useRef, useCallback } from 'react';
import { UserRound, Info, HandMetal, Bot, ArrowLeft } from 'lucide-react';
import { useMessages } from '@/hooks/useMessages';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';

interface ChatViewProps {
  conversationId: string | null;
  onToggleSidebar?: () => void;
  onBack?: () => void;
}

const statusLabels: Record<string, string> = {
  active: 'Activa',
  handoff: 'Handoff',
  resolved: 'Resuelta',
  archived: 'Archivada',
};

const statusVariants: Record<string, 'success' | 'warning' | 'secondary' | 'outline'> = {
  active: 'success',
  handoff: 'warning',
  resolved: 'secondary',
  archived: 'outline',
};

export function ChatView({ conversationId, onToggleSidebar, onBack }: ChatViewProps) {
  const { messages, conversation, loading, sendMessage, refetch } = useMessages(conversationId);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleTakeOver = useCallback(async () => {
    if (!conversationId) return;
    await api.patch(`/api/conversations/${conversationId}`, { status: 'handoff' });
    refetch();
  }, [conversationId, refetch]);

  const handleReturnToBot = useCallback(async () => {
    if (!conversationId) return;
    await api.patch(`/api/conversations/${conversationId}`, { status: 'active' });
    refetch();
  }, [conversationId, refetch]);

  const handleManualSend = useCallback(async (text: string) => {
    if (!conversationId) return;
    if (conversation?.status === 'active') {
      await api.patch(`/api/conversations/${conversationId}`, { status: 'handoff' });
    }
    await sendMessage(text);
  }, [conversationId, conversation?.status, sendMessage]);

  if (!conversationId) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center bg-wa-hover">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-wa-green/10">
          <Bot className="h-8 w-8 text-wa-green" />
        </div>
        <h2 className="text-xl font-light text-wa-text-primary">Loomi Dashboard</h2>
        <p className="mt-2 text-sm text-wa-text-secondary">
          Selecciona una conversación para ver los mensajes
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center bg-wa-chat-bg-light">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-wa-green border-t-transparent" />
      </div>
    );
  }

  const isHandoff = conversation?.status === 'handoff';
  const isActive = conversation?.status === 'active';

  return (
    <div className="flex flex-1 flex-col">
      {/* Chat Header */}
      <div className="flex h-14 items-center justify-between border-b border-wa-border bg-wa-hover px-2 md:px-4">
        <div className="flex items-center gap-2 md:gap-3 min-w-0">
          {onBack && (
            <button onClick={onBack} className="flex md:hidden h-9 w-9 shrink-0 items-center justify-center rounded-full text-wa-text-secondary hover:bg-wa-border">
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-wa-teal text-white">
            <UserRound className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-wa-text-primary">
              {conversation?.contact_name || conversation?.phone_number}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs text-wa-text-secondary">
                {conversation?.phone_number}
              </span>
              {conversation?.status && (
                <Badge variant={statusVariants[conversation.status]} className="text-[10px] px-1.5 py-0">
                  {statusLabels[conversation.status]}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isHandoff && (
            <Button variant='outline' size='sm' onClick={handleReturnToBot} className='text-xs'>
              <Bot className='mr-1.5 h-3.5 w-3.5' />
              Devolver al bot
            </Button>
          )}
          {isActive && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleTakeOver}
              className="text-xs"
            >
              <HandMetal className="mr-1.5 h-3.5 w-3.5" />
              Tomar control
            </Button>
          )}
          <button
            onClick={onToggleSidebar}
            className="flex h-9 w-9 items-center justify-center rounded-full text-wa-text-secondary transition-colors hover:bg-wa-border"
          >
            <Info className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* AI Active Banner */}
      {isActive && (
        <div className="flex items-center justify-center gap-2 bg-wa-green/10 py-1.5 text-xs text-wa-dark-header">
          <Bot className="h-3.5 w-3.5" />
          Loomi está respondiendo
        </div>
      )}
      {isHandoff && (
        <div className='flex items-center justify-center gap-2 bg-yellow-50 py-1.5 text-xs text-yellow-700 border-b border-yellow-200'>
          <HandMetal className='h-3.5 w-3.5' />
          Modo manual — el bot está pausado
        </div>
      )}

      {/* Messages */}
      <div className="wa-chat-bg flex-1 overflow-y-auto px-3 md:px-12 py-4">
        {messages.map((msg, idx) => (
          <MessageBubble
            key={msg.id}
            content={msg.content}
            role={msg.role}
            createdAt={msg.created_at}
            isLast={idx === messages.length - 1 && msg.role === 'assistant'}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Chat Input (always shown) */}
      <ChatInput onSend={handleManualSend} />
    </div>
  );
}
