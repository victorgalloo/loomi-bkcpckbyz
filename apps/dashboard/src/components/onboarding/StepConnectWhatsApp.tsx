'use client';

import { useEffect, useState, useCallback } from 'react';
import { Smartphone, CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';

interface QRResponse {
  qr_code: string | null;
  status: 'disconnected' | 'connecting' | 'connected' | 'qr_pending';
}

interface StepConnectWhatsAppProps {
  onComplete: () => void;
}

export function StepConnectWhatsApp({ onComplete }: StepConnectWhatsAppProps) {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [status, setStatus] = useState<QRResponse['status']>('disconnected');

  const pollQR = useCallback(async () => {
    try {
      const res = await api.get<QRResponse>('/api/whatsapp/qr');
      setQrCode(res.qr_code);
      setStatus(res.status);
      if (res.status === 'connected') {
        onComplete();
      }
    } catch {
      // Retry on failure
    }
  }, [onComplete]);

  useEffect(() => {
    pollQR();
    const interval = setInterval(pollQR, 3000);
    return () => clearInterval(interval);
  }, [pollQR]);

  return (
    <div className="flex flex-col items-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-wa-green/10">
        <Smartphone className="h-8 w-8 text-wa-green" />
      </div>

      <h2 className="mb-2 text-2xl font-semibold text-wa-text-primary">
        Conecta tu WhatsApp
      </h2>
      <p className="mb-8 text-center text-sm text-wa-text-secondary">
        Escanea el código QR con tu WhatsApp para vincular tu número de negocio
      </p>

      {status === 'connected' ? (
        <div className="flex flex-col items-center gap-3 py-8">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-wa-green/10">
            <CheckCircle2 className="h-10 w-10 text-wa-green" />
          </div>
          <p className="text-lg font-medium text-wa-green">¡Conectado!</p>
          <p className="text-sm text-wa-text-secondary">Tu WhatsApp está vinculado correctamente</p>
        </div>
      ) : qrCode ? (
        <div className="flex flex-col items-center gap-4">
          <div className="rounded-2xl border-2 border-wa-border bg-white p-4 shadow-sm">
            {/* QR Code rendered as an image from base64 or URL */}
            <img
              src={qrCode.startsWith('data:') ? qrCode : `data:image/png;base64,${qrCode}`}
              alt="QR Code"
              className="h-64 w-64"
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-wa-text-secondary">
            <Loader2 className="h-4 w-4 animate-spin" />
            Esperando escaneo...
          </div>
          <div className="mt-4 rounded-lg bg-wa-hover p-4 text-sm text-wa-text-secondary">
            <p className="mb-2 font-medium text-wa-text-primary">Instrucciones:</p>
            <ol className="list-inside list-decimal space-y-1">
              <li>Abre WhatsApp en tu teléfono</li>
              <li>Ve a Ajustes → Dispositivos vinculados</li>
              <li>Toca &quot;Vincular un dispositivo&quot;</li>
              <li>Escanea este código QR</li>
            </ol>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-12">
          <Loader2 className="h-8 w-8 animate-spin text-wa-green" />
          <p className="text-sm text-wa-text-secondary">
            {status === 'connecting' ? 'Conectando...' : 'Generando código QR...'}
          </p>
        </div>
      )}
    </div>
  );
}
