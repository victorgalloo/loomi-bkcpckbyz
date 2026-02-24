'use client';

import { Suspense, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { useConversations } from '@/hooks/useConversations';
import { ConversationList } from '@/components/inbox/ConversationList';
import { ChatView } from '@/components/inbox/ChatView';
import { LeadSidebar } from '@/components/inbox/LeadSidebar';
import { useMessages } from '@/hooks/useMessages';

export default function InboxPage() {
  return (
    <Suspense fallback={<div className="flex h-full items-center justify-center"><div className="animate-spin h-8 w-8 border-2 border-green-500 border-t-transparent rounded-full" /></div>}>
      <InboxContent />
    </Suspense>
  );
}

function InboxContent() {
  const searchParams = useSearchParams();
  const initialConversation = searchParams.get('conversation');

  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(initialConversation);
  const [showSidebar, setShowSidebar] = useState(false);

  const { conversations, loading } = useConversations(filter === 'all' ? undefined : filter);
  const { conversation } = useMessages(selectedId);

  const handleSelect = useCallback((id: string) => {
    setSelectedId(id);
    setShowSidebar(false);
  }, []);

  return (
    <div className="flex h-full">
      {/* Left Panel — Conversation List */}
      <ConversationList
        conversations={conversations.map((c) => ({
          id: c.id,
          phone_number: c.phone_number,
          contact_name: c.contact_name,
          status: c.status,
          last_message_at: c.last_message_at,
          last_message: c.last_message,
          unread_count: c.unread_count,
        }))}
        selectedId={selectedId}
        onSelect={handleSelect}
        filter={filter}
        onFilterChange={setFilter}
      />

      {/* Right Panel — Chat View */}
      <ChatView
        conversationId={selectedId}
        onToggleSidebar={() => setShowSidebar((s) => !s)}
      />

      {/* Optional Right Sidebar — Lead Info */}
      {showSidebar && conversation?.lead && (
        <LeadSidebar
          lead={conversation.lead}
          onClose={() => setShowSidebar(false)}
        />
      )}
    </div>
  );
}
