'use client';

import { cn } from '@/lib/utils';
import { formatTime } from '@/lib/utils';
import { Check, CheckCheck } from 'lucide-react';

interface MessageBubbleProps {
  content: string;
  role: 'user' | 'assistant' | 'system';
  createdAt: string;
  isLast?: boolean;
}

export function MessageBubble({ content, role, createdAt, isLast }: MessageBubbleProps) {
  if (role === 'system') {
    return (
      <div className="flex justify-center py-1">
        <div className="rounded-lg bg-white/80 px-4 py-1.5 text-center text-xs text-wa-text-secondary shadow-sm">
          {content}
        </div>
      </div>
    );
  }

  const isOutgoing = role === 'assistant';

  return (
    <div
      className={cn('flex mb-1', isOutgoing ? 'justify-end' : 'justify-start')}
    >
      <div
        className={cn(
          'relative max-w-[65%] rounded-lg px-3 py-1.5 shadow-sm',
          isOutgoing
            ? 'bg-wa-bubble-out-light bubble-out'
            : 'bg-wa-bubble-in-light bubble-in'
        )}
      >
        <p className="text-sm text-wa-text-primary whitespace-pre-wrap break-words">
          {content}
        </p>
        <div
          className={cn(
            'flex items-center justify-end gap-1 -mb-0.5 mt-0.5',
          )}
        >
          <span className="text-[11px] text-wa-text-secondary leading-none">
            {formatTime(createdAt)}
          </span>
          {isOutgoing && (
            isLast ? (
              <CheckCheck className="h-3.5 w-3.5 text-blue-500" />
            ) : (
              <CheckCheck className="h-3.5 w-3.5 text-wa-text-secondary" />
            )
          )}
        </div>
      </div>
    </div>
  );
}
