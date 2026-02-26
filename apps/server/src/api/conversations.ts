import { Hono } from 'hono';
import { listConversations, getConversation, getMessages, updateConversation, addMessage, exportConversations, searchMessages } from '../db/queries.js';
import { getAuth } from './middleware.js';
import { getSupabase } from '../db/client.js';
import { sessionManager } from '../whatsapp/session-manager.js';
import { logger } from '../logger.js';

export const conversationRoutes = new Hono();

function csvEscape(val: unknown): string {
  return `"${String(val ?? '').replace(/"/g, '""')}"`;
}

conversationRoutes.get('/export', async (c) => {
  const { orgId } = getAuth(c);
  const rows = await exportConversations(orgId);

  const header = ['contact_name', 'phone_number', 'status', 'message_count', 'last_message_at', 'created_at'];
  const csvRows = rows.map((r) => [
    csvEscape(r.contact_name),
    csvEscape(r.phone_number),
    csvEscape(r.status),
    csvEscape(r.message_count),
    csvEscape(r.last_message_at),
    csvEscape(r.created_at),
  ].join(','));

  const csv = [header.join(','), ...csvRows].join('\n');

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename=conversations.csv',
    },
  });
});

conversationRoutes.get('/search', async (c) => {
  const { orgId } = getAuth(c);
  const q = c.req.query('q') || '';
  if (!q.trim()) return c.json({ data: [] });

  const results = await searchMessages(orgId, q.trim());
  return c.json({ data: results });
});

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

// Tags
conversationRoutes.post('/:id/tags', async (c) => {
  const { tag } = await c.req.json();
  if (!tag) return c.json({ error: 'Tag requerido' }, 400);
  const conv = await getConversation(c.req.param('id'));
  if (!conv) return c.json({ error: 'Not found' }, 404);
  const tags = Array.from(new Set([...(conv.tags || []), tag]));
  await getSupabase().from('conversations').update({ tags }).eq('id', c.req.param('id'));
  return c.json({ tags });
});

conversationRoutes.delete('/:id/tags/:tag', async (c) => {
  const conv = await getConversation(c.req.param('id'));
  if (!conv) return c.json({ error: 'Not found' }, 404);
  const tags = (conv.tags || []).filter((t: string) => t !== c.req.param('tag'));
  await getSupabase().from('conversations').update({ tags }).eq('id', c.req.param('id'));
  return c.json({ tags });
});

// Pin/unpin
conversationRoutes.post('/:id/pin', async (c) => {
  const conv = await getConversation(c.req.param('id'));
  if (!conv) return c.json({ error: 'Not found' }, 404);
  const pinned = !conv.pinned;
  await getSupabase().from('conversations').update({ pinned }).eq('id', c.req.param('id'));
  return c.json({ pinned });
});

// Mark as read
conversationRoutes.post('/:id/read', async (c) => {
  await getSupabase().from('conversations').update({ unread_count: 0 }).eq('id', c.req.param('id'));
  return c.json({ ok: true });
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
