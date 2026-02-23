import { Hono } from 'hono';
import * as db from '../db/queries.js';
import { sessionManager } from '../whatsapp/session-manager.js';
import type { PaginatedResponse, ConversationWithLastMessage, ConversationDetail } from '@loomi/shared';

const app = new Hono();

// GET /api/conversations — List conversations (paginated)
app.get('/', async (c) => {
  const { organizationId } = c.get('auth');
  const status = c.req.query('status');
  const page = parseInt(c.req.query('page') ?? '1', 10);
  const perPage = parseInt(c.req.query('per_page') ?? '25', 10);

  const { data, total } = await db.listConversations(organizationId, {
    status,
    page,
    perPage,
  });

  const response: PaginatedResponse<ConversationWithLastMessage> = {
    data,
    total,
    page,
    per_page: perPage,
    total_pages: Math.ceil(total / perPage),
  };

  return c.json(response);
});

// GET /api/conversations/:id — Get conversation with messages
app.get('/:id', async (c) => {
  const { organizationId } = c.get('auth');
  const id = c.req.param('id');

  const detail = await db.getConversationDetail(id);
  if (!detail || detail.organization_id !== organizationId) {
    return c.json({ error: 'Conversación no encontrada' }, 404);
  }

  return c.json(detail);
});

// POST /api/conversations/:id/send — Send message as human agent
app.post('/:id/send', async (c) => {
  const { organizationId } = c.get('auth');
  const id = c.req.param('id');

  const body = await c.req.json<{ message: string }>();
  if (!body.message?.trim()) {
    return c.json({ error: 'El mensaje no puede estar vacío' }, 400);
  }

  const conversation = await db.getConversation(id);
  if (!conversation || conversation.organization_id !== organizationId) {
    return c.json({ error: 'Conversación no encontrada' }, 404);
  }

  // Save the message
  const message = await db.createMessage(id, 'assistant', body.message.trim());

  // Send via WhatsApp
  try {
    await sessionManager.sendMessage(
      organizationId,
      conversation.phone_number,
      body.message.trim()
    );
  } catch (error) {
    return c.json(
      { error: 'No se pudo enviar el mensaje por WhatsApp. ¿La sesión está conectada?' },
      502
    );
  }

  // Update last message timestamp
  await db.updateConversation(id, {});

  return c.json(message, 201);
});

// PATCH /api/conversations/:id — Update conversation status
app.patch('/:id', async (c) => {
  const { organizationId } = c.get('auth');
  const id = c.req.param('id');

  const body = await c.req.json<{ status?: string }>();

  const conversation = await db.getConversation(id);
  if (!conversation || conversation.organization_id !== organizationId) {
    return c.json({ error: 'Conversación no encontrada' }, 404);
  }

  const validStatuses = ['active', 'handoff', 'resolved', 'archived'];
  if (body.status && !validStatuses.includes(body.status)) {
    return c.json({ error: 'Estado inválido' }, 400);
  }

  const updated = await db.updateConversation(id, {
    status: body.status as any,
  });

  return c.json(updated);
});

export default app;
