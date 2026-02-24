import { Hono } from 'hono';
import { getWhatsAppSession, getOrCreateDefaultOrg, upsertWhatsAppSession } from '../db/queries.js';
import { sessionManager } from '../whatsapp/session-manager.js';

export const whatsappRoutes = new Hono();

whatsappRoutes.get('/status', async (c) => {
  const org = await getOrCreateDefaultOrg();
  const session = await getWhatsAppSession(org.id);
  return c.json({
    status: session?.status || 'disconnected',
    phone_number: session?.phone_number || null,
    qr_code: session?.qr_code || null,
  });
});

whatsappRoutes.get('/qr', async (c) => {
  const org = await getOrCreateDefaultOrg();
  const session = await getWhatsAppSession(org.id);
  return c.json({
    qr_code: session?.qr_code || null,
    status: session?.status || 'disconnected',
  });
});

whatsappRoutes.post('/connect', async (c) => {
  const org = await getOrCreateDefaultOrg();
  // Reset status before connecting
  await upsertWhatsAppSession(org.id, { status: 'connecting', qr_code: null });
  // Fire and forget — don't await, Baileys connection is long-lived
  sessionManager.connect(org.id).catch(async (err) => {
    console.error('WhatsApp connect error:', err);
    await upsertWhatsAppSession(org.id, { status: 'error' });
  });
  return c.json({ status: 'connecting' });
});

whatsappRoutes.post('/disconnect', async (c) => {
  const org = await getOrCreateDefaultOrg();
  await sessionManager.disconnect(org.id);
  return c.json({ ok: true, status: 'disconnected' });
});
