import { Hono } from 'hono';
import { listHandoffs, updateHandoff, getConversation, updateConversation } from '../db/queries.js';
import { getAuth } from './middleware.js';
import { sessionManager } from '../whatsapp/session-manager.js';
import { logger } from '../logger.js';

export const handoffRoutes = new Hono();

handoffRoutes.get('/', async (c) => {
  const { orgId } = getAuth(c);
  const status = c.req.query('status');
  const handoffs = await listHandoffs(orgId, status || undefined);
  return c.json({ data: handoffs });
});

handoffRoutes.post('/:id/accept', async (c) => {
  const { orgId } = getAuth(c);
  const handoffId = c.req.param('id');

  const handoffs = await listHandoffs(orgId);
  const handoff = handoffs.find((h) => h.id === handoffId);

  if (handoff?.conversation_id) {
    const conv = await getConversation(handoff.conversation_id);
    if (conv?.phone_number) {
      try {
        await sessionManager.sendMessage(
          orgId,
          conv.phone_number,
          'Un agente humano tomará tu conversación. Te atenderemos en breve.',
        );
      } catch (err) {
        logger.warn({ err }, 'Failed to send accept WhatsApp message to customer');
      }
    }
    await updateConversation(handoff.conversation_id, { status: 'handoff' } as any);
  }

  await updateHandoff(handoffId, { status: 'accepted' });
  return c.json({ ok: true });
});

handoffRoutes.post('/:id/resolve', async (c) => {
  const { orgId } = getAuth(c);
  const handoffId = c.req.param('id');

  const handoffs = await listHandoffs(orgId);
  const handoff = handoffs.find((h) => h.id === handoffId);

  if (handoff?.conversation_id) {
    const conv = await getConversation(handoff.conversation_id);
    if (conv?.phone_number) {
      try {
        await sessionManager.sendMessage(
          orgId,
          conv.phone_number,
          'Tu consulta ha sido resuelta. Si necesitas algo más, ¡escríbenos!',
        );
      } catch (err) {
        logger.warn({ err }, 'Failed to send resolve WhatsApp message to customer');
      }
    }
    await updateConversation(handoff.conversation_id, { status: 'active' } as any);
  }

  await updateHandoff(handoffId, { status: 'resolved', resolved_at: new Date().toISOString() });
  return c.json({ ok: true });
});
