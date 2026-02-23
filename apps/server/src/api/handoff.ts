import { Hono } from 'hono';
import * as db from '../db/queries.js';
import { handoffService } from '../services/handoff.js';
import type { PaginatedResponse, Handoff } from '@loomi/shared';

const app = new Hono();

// GET /api/handoffs — List pending handoffs
app.get('/', async (c) => {
  const { organizationId } = c.get('auth');
  const status = c.req.query('status') ?? 'pending';
  const page = parseInt(c.req.query('page') ?? '1', 10);
  const perPage = parseInt(c.req.query('per_page') ?? '25', 10);

  const { data, total } = await db.listHandoffs(organizationId, {
    status,
    page,
    perPage,
  });

  const response: PaginatedResponse<Handoff> = {
    data,
    total,
    page,
    per_page: perPage,
    total_pages: Math.ceil(total / perPage),
  };

  return c.json(response);
});

// POST /api/handoffs/:id/accept — Accept handoff
app.post('/:id/accept', async (c) => {
  const { organizationId, userId } = c.get('auth');
  const id = c.req.param('id');

  const handoff = await db.getHandoff(id);
  if (!handoff || handoff.organization_id !== organizationId) {
    return c.json({ error: 'Handoff no encontrado' }, 404);
  }

  if (handoff.status !== 'pending') {
    return c.json({ error: 'Este handoff ya fue procesado' }, 409);
  }

  await handoffService.accept(id, userId);
  const updated = await db.getHandoff(id);
  return c.json(updated);
});

// POST /api/handoffs/:id/resolve — Resolve handoff
app.post('/:id/resolve', async (c) => {
  const { organizationId } = c.get('auth');
  const id = c.req.param('id');

  const handoff = await db.getHandoff(id);
  if (!handoff || handoff.organization_id !== organizationId) {
    return c.json({ error: 'Handoff no encontrado' }, 404);
  }

  if (handoff.status === 'resolved') {
    return c.json({ error: 'Este handoff ya fue resuelto' }, 409);
  }

  await handoffService.resolve(id);
  const updated = await db.getHandoff(id);
  return c.json(updated);
});

export default app;
