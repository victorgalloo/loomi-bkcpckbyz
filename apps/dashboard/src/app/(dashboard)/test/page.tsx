'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Bot, SendHorizontal, RotateCcw, Info } from 'lucide-react';
import { Header } from '@/components/shared/Header';
import { Button } from '@/components/ui/button';
import { MessageBubble } from '@/components/inbox/MessageBubble';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { api } from '@/lib/api';

interface TestMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

interface ExtractedInfo {
  name: string | null;
  email: string | null;
  company: string | null;
  company_size: string | null;
  budget: string | null;
  timeline: string | null;
  interest: string | null;
  pain_points: string | null;
}

interface TestChatResponse {
  reply: string;
  conversation_id: string;
  extracted_info: ExtractedInfo;
  lead_score: number;
}

export default function TestPage() {
  const [messages, setMessages] = useState<TestMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [convId, setConvId] = useState<string | undefined>();
  const [extractedInfo, setExtractedInfo] = useState<ExtractedInfo | null>(null);
  const [leadScore, setLeadScore] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || sending) return;

    const userMsg: TestMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await api.post<TestChatResponse>('/api/test/chat', {
        message: text,
        conversation_id: convId,
        organization_id: '', // Server resolves from auth
      });

      setConvId(res.conversation_id);
      setExtractedInfo(res.extracted_info);
      setLeadScore(res.lead_score);

      const botMsg: TestMessage = {
        id: `b-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        created_at: new Date().toISOString(),
      };
      setMessages((m) => [...m, botMsg]);
    } catch {
      const errorMsg: TestMessage = {
        id: `e-${Date.now()}`,
        role: 'assistant',
        content: 'Error al conectar con el servidor. Verifica que el servidor esté corriendo.',
        created_at: new Date().toISOString(),
      };
      setMessages((m) => [...m, errorMsg]);
    } finally {
      setSending(false);
    }
  }, [input, sending, convId]);

  const handleReset = () => {
    setMessages([]);
    setConvId(undefined);
    setExtractedInfo(null);
    setLeadScore(0);
  };

  return (
    <div className="flex h-full flex-col">
      <Header title="Modo de prueba">
        <Button variant="outline" size="sm" onClick={handleReset}>
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
          Reiniciar
        </Button>
      </Header>

      <div className="flex flex-1 overflow-hidden">
        {/* Chat Panel */}
        <div className="flex flex-1 flex-col">
          {/* Chat Header */}
          <div className="flex items-center gap-3 border-b border-wa-border bg-wa-hover px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-wa-green text-white">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-wa-text-primary">Loomi Bot (Prueba)</p>
              <p className="text-xs text-wa-text-secondary">
                Los mensajes aquí no se envían por WhatsApp
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="wa-chat-bg flex-1 overflow-y-auto px-12 py-4">
            {messages.length === 0 && (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <Bot className="mx-auto mb-3 h-12 w-12 text-wa-text-secondary/30" />
                  <p className="text-sm text-wa-text-secondary">
                    Envía un mensaje para probar tu agente de ventas
                  </p>
                </div>
              </div>
            )}
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                content={msg.content}
                role={msg.role}
                createdAt={msg.created_at}
              />
            ))}
            {sending && (
              <div className="flex justify-end mb-1">
                <div className="rounded-lg bg-wa-bubble-out-light px-4 py-2.5 shadow-sm">
                  <div className="flex gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-wa-text-secondary [animation-delay:0ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-wa-text-secondary [animation-delay:150ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-wa-text-secondary [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="flex items-end gap-2 border-t border-wa-border bg-wa-hover px-4 py-3">
            <div className="flex-1">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Escribe un mensaje de prueba..."
                disabled={sending}
                rows={1}
                className="w-full resize-none rounded-lg border-0 bg-white px-3 py-2.5 text-sm text-wa-text-primary placeholder:text-wa-text-secondary focus:outline-none focus:ring-1 focus:ring-wa-green"
                style={{ maxHeight: '120px' }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = 'auto';
                  target.style.height = Math.min(target.scrollHeight, 120) + 'px';
                }}
              />
            </div>
            <button
              onClick={handleSend}
              disabled={sending || !input.trim()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-wa-green text-white transition-colors hover:bg-wa-teal disabled:opacity-50"
            >
              <SendHorizontal className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Side Panel — Extracted Info */}
        <div className="w-[300px] border-l border-wa-border bg-white">
          <div className="border-b border-wa-border bg-wa-hover px-4 py-3">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-wa-text-secondary" />
              <h3 className="text-sm font-semibold text-wa-text-primary">Info extraída</h3>
            </div>
          </div>

          <div className="p-4">
            {/* Score */}
            <div className="mb-4 text-center">
              <div className="mb-1 text-2xl font-bold text-wa-green">{leadScore}</div>
              <Progress value={leadScore} className="mb-1" />
              <p className="text-xs text-wa-text-secondary">Puntuación del lead</p>
            </div>

            <Separator className="my-4" />

            {extractedInfo ? (
              <div className="space-y-3">
                {Object.entries(extractedInfo).map(([key, value]) => {
                  if (!value) return null;
                  const labels: Record<string, string> = {
                    name: 'Nombre',
                    email: 'Email',
                    company: 'Empresa',
                    company_size: 'Tamaño',
                    budget: 'Presupuesto',
                    timeline: 'Timeline',
                    interest: 'Interés',
                    pain_points: 'Puntos de dolor',
                  };
                  return (
                    <div key={key}>
                      <Label className="text-xs text-wa-text-secondary">
                        {labels[key] || key}
                      </Label>
                      <p className="text-sm text-wa-text-primary">{value}</p>
                    </div>
                  );
                })}

                {Object.values(extractedInfo).every((v) => !v) && (
                  <p className="text-center text-sm text-wa-text-secondary">
                    Aún no se ha extraído información
                  </p>
                )}
              </div>
            ) : (
              <p className="text-center text-sm text-wa-text-secondary">
                La información se mostrará aquí conforme el bot la extraiga de la conversación
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
