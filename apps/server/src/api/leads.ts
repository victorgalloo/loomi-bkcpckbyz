import { Hono } from 'hono';
import { listLeads, getLead, updateLead } from '../db/queries.js';
import { getAuth } from './middleware.js';

export const leadRoutes = new Hono();

function csvEscape(val: unknown): string {
  return `"${String(val ?? '').replace(/"/g, '""')}"`;
}

leadRoutes.get('/export', async (c) => {
  const { orgId } = getAuth(c);
  const leads = await listLeads(orgId);

  const header = ['name', 'phone', 'email', 'company', 'score', 'status', 'tags', 'created_at'];
  const rows = leads.map((l) => [
    csvEscape(l.name),
    csvEscape(l.phone_number),
    csvEscape(l.email),
    csvEscape(l.company),
    csvEscape(l.score),
    csvEscape(l.status),
    csvEscape(''),
    csvEscape(l.created_at),
  ].join(','));

  const csv = [header.join(','), ...rows].join('\n');

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename=leads.csv',
    },
  });
});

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
