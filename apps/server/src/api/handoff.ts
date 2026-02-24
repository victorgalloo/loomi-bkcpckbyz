import { Hono } from 'hono';
import { listHandoffs, updateHandoff } from '../db/queries.js';
import { getAuth } from './middleware.js';

export const handoffRoutes = new Hono();

handoffRoutes.get('/', async (c) => {
  const { orgId } = getAuth(c);
  const status = c.req.query('status');
  const handoffs = await listHandoffs(orgId, status || undefined);
  return c.json({ data: handoffs });
});

handoffRoutes.post('/:id/accept', async (c) => {
  await updateHandoff(c.req.param('id'), { status: 'accepted' });
  return c.json({ ok: true });
});

handoffRoutes.post('/:id/resolve', async (c) => {
  await updateHandoff(c.req.param('id'), { status: 'resolved', resolved_at: new Date().toISOString() });
  return c.json({ ok: true });
});
