'use client';

import { useState, useEffect, useCallback } from 'react';
import { Smartphone, CheckCircle2, XCircle, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { supabase } from '@/lib/supabase';

interface WhatsAppStatus {
  status: 'disconnected' | 'connecting' | 'connected' | 'qr_pending';
  phone_number: string | null;
  last_connected_at: string | null;
}

interface QRResponse {
  qr_code: string | null;
  status: string;
}

export function WhatsAppSettings() {
  const [status, setStatus] = useState<WhatsAppStatus>({
    status: 'disconnected',
    phone_number: null,
    last_connected_at: null,
  });
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await api.get<WhatsAppStatus>('/api/whatsapp/status');
      setStatus(res);
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    const channel = supabase
      .channel('whatsapp-session-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'whatsapp_sessions' },
        () => {
          fetchStatus();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchStatus]);

  useEffect(() => {
    if (!showQR) return;

    const poll = async () => {
      try {
        const res = await api.get<QRResponse>('/api/whatsapp/qr');
        setQrCode(res.qr_code);
        if (res.status === 'connected') {
          setShowQR(false);
          fetchStatus();
        }
      } catch {
        // Retry
      }
    };

    poll();
    const interval = setInterval(poll, 3000);
    return () => clearInterval(interval);
  }, [showQR, fetchStatus]);

  const handleDisconnect = async () => {
    try {
      await api.post('/api/whatsapp/disconnect');
      fetchStatus();
    } catch {
      // Handle error
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-wa-green" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status */}
      <div className="flex items-center gap-4 rounded-lg border border-wa-border p-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-wa-green/10">
          <Smartphone className="h-6 w-6 text-wa-green" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-wa-text-primary">WhatsApp</h3>
            {status.status === 'connected' ? (
              <Badge variant="success">Conectado</Badge>
            ) : (
              <Badge variant="destructive">Desconectado</Badge>
            )}
          </div>
          {status.phone_number && (
            <p className="text-sm text-wa-text-secondary">{status.phone_number}</p>
          )}
          {status.last_connected_at && (
            <p className="text-xs text-wa-text-secondary">
              Última conexión: {new Date(status.last_connected_at).toLocaleString('es-MX')}
            </p>
          )}
        </div>
        <div>
          {status.status === 'connected' ? (
            <Button variant="outline" size="sm" onClick={handleDisconnect}>
              <XCircle className="mr-1.5 h-4 w-4" />
              Desconectar
            </Button>
          ) : (
            <Button size="sm" onClick={() => setShowQR(true)}>
              <RefreshCw className="mr-1.5 h-4 w-4" />
              Reconectar
            </Button>
          )}
        </div>
      </div>

      {/* QR Code for reconnection */}
      {showQR && (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-wa-border p-6">
          <h3 className="font-medium text-wa-text-primary">Escanea el código QR</h3>
          {qrCode ? (
            <div className="rounded-xl border border-wa-border bg-white p-4">
              <img
                src={qrCode.startsWith('data:') ? qrCode : `data:image/png;base64,${qrCode}`}
                alt="QR Code"
                className="h-48 w-48"
              />
            </div>
          ) : (
            <div className="flex h-48 w-48 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-wa-green" />
            </div>
          )}
          <p className="text-sm text-wa-text-secondary">
            Abre WhatsApp → Dispositivos vinculados → Vincular dispositivo
          </p>
          <Button variant="outline" size="sm" onClick={() => setShowQR(false)}>
            Cancelar
          </Button>
        </div>
      )}

      {/* Info */}
      {status.status === 'connected' && (
        <div className="rounded-lg border border-wa-border bg-wa-hover/50 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-wa-green" />
            <div>
              <p className="text-sm font-medium text-wa-text-primary">
                Tu WhatsApp está activo
              </p>
              <p className="text-xs text-wa-text-secondary">
                Los mensajes entrantes serán procesados por Loomi automáticamente.
                Puedes tomar control de cualquier conversación desde el inbox.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
