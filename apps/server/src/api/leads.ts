import { Hono } from 'hono';
import { listLeads, getLead, updateLead } from '../db/queries.js';
import { getAuth } from './middleware.js';

export const leadRoutes = new Hono();

leadRoutes.get('/', async (c) => {
  const { orgId } = getAuth(c);
  const status = c.req.query('status');
  const leads = await listLeads(orgId, status || undefined);
  return c.json({ data: leads });
});

leadRoutes.get('/:id', async (c) => {
  const lead = await getLead(c.req.param('id'));
  if (!lead) return c.json({ error: 'Lead no encontrado' }, 404);
  return c.json(lead);
});

leadRoutes.patch('/:id', async (c) => {
  const body = await c.req.json();
  await updateLead(c.req.param('id'), body);
  const updated = await getLead(c.req.param('id'));
  return c.json(updated);
});
