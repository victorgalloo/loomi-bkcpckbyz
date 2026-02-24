import { Hono } from 'hono';
import { listHandoffs, updateHandoff, getOrCreateDefaultOrg } from '../db/queries.js';

export const handoffRoutes = new Hono();

handoffRoutes.get('/', async (c) => {
  const org = await getOrCreateDefaultOrg();
  const status = c.req.query('status');
  const handoffs = await listHandoffs(org.id, status || undefined);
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
