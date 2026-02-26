import { Hono } from 'hono';
import { listConversations, getConversation, getMessages, updateConversation, addMessage } from '../db/queries.js';
import { getAuth } from './middleware.js';
import { sessionManager } from '../whatsapp/session-manager.js';
import { logger } from '../logger.js';

export const conversationRoutes = new Hono();

conversationRoutes.get('/', async (c) => {
  const { orgId } = getAuth(c);
  const status = c.req.query('status');
  const conversations = await listConversations(orgId, status);
  return c.json({ data: conversations });
});

conversationRoutes.get('/:id', async (c) => {
  const conv = await getConversation(c.req.param('id'));
  if (!conv) return c.json({ error: 'Conversación no encontrada' }, 404);
  const messages = await getMessages(conv.id);
  return c.json({ ...conv, messages });
});

conversationRoutes.patch('/:id', async (c) => {
  const body = await c.req.json();
  await updateConversation(c.req.param('id'), body);
  const updated = await getConversation(c.req.param('id'));
  return c.json(updated);
});

conversationRoutes.post('/:id/send', async (c) => {
  const { orgId } = getAuth(c);
  const { message } = await c.req.json();
  if (!message) return c.json({ error: 'Mensaje requerido' }, 400);
  const conv = await getConversation(c.req.param('id'));
  if (!conv) return c.json({ error: 'Conversación no encontrada' }, 404);
  const msg = await addMessage(conv.id, 'assistant', message);
  try {
    await sessionManager.sendMessage(orgId, conv.phone_number, message);
  } catch (err) {
    logger.warn({ err }, 'WhatsApp send failed, message saved to DB only');
  }
  return c.json(msg);
});
