import { Hono } from 'hono';
import * as db from '../db/queries.js';
import { sessionManager } from '../whatsapp/session-manager.js';
import { qrManager } from '../whatsapp/qr-manager.js';
import type { QRCodeResponse, WhatsAppStatusResponse } from '@loomi/shared';

const app = new Hono();

// POST /api/whatsapp/connect — Start WhatsApp connection (generates QR)
app.post('/connect', async (c) => {
  const { organizationId } = c.get('auth');

  const session = await db.getWhatsAppSession(organizationId);
  if (session?.status === 'connected') {
    return c.json({ error: 'Ya hay una sesión activa de WhatsApp' }, 409);
  }

  try {
    await sessionManager.connect(organizationId);
    return c.json({ status: 'connecting', message: 'Generando código QR...' });
  } catch (error) {
    return c.json({ error: 'Error al iniciar conexión WhatsApp' }, 500);
  }
});

// GET /api/whatsapp/qr — Get QR code for linking (polled by dashboard)
app.get('/qr', async (c) => {
  const { organizationId } = c.get('auth');

  const { qr_code, status } = await qrManager.getQR(organizationId);
  const response: QRCodeResponse = { qr_code, status: status as any };
  return c.json(response);
});

// GET /api/whatsapp/status — Connection status
app.get('/status', async (c) => {
  const { organizationId } = c.get('auth');

  const session = await db.getWhatsAppSession(organizationId);
  const response: WhatsAppStatusResponse = {
    status: session?.status ?? 'disconnected',
    phone_number: session?.phone_number ?? null,
    last_connected_at: session?.last_connected_at ?? null,
  };

  return c.json(response);
});

// POST /api/whatsapp/disconnect — Disconnect WhatsApp
app.post('/disconnect', async (c) => {
  const { organizationId } = c.get('auth');

  try {
    await sessionManager.disconnect(organizationId);
    return c.json({ status: 'disconnected', message: 'WhatsApp desconectado' });
  } catch (error) {
    return c.json({ error: 'Error al desconectar WhatsApp' }, 500);
  }
});

export default app;
