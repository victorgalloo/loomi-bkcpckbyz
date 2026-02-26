import { Hono } from 'hono';
import { listLeads, getLead, updateLead } from '../db/queries.js';
import { getSupabase } from '../db/client.js';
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

leadRoutes.post('/bulk', async (c) => {
  const { orgId } = getAuth(c);
  const { ids, action, status } = await c.req.json();
  if (!ids?.length) return c.json({ error: 'IDs requeridos' }, 400);

  const sb = getSupabase();
  if (action === 'update_status' && status) {
    await sb.from('leads').update({ status, updated_at: new Date().toISOString() }).in('id', ids).eq('organization_id', orgId);
  } else if (action === 'delete') {
    await sb.from('leads').delete().in('id', ids).eq('organization_id', orgId);
  } else {
    return c.json({ error: 'Acción no válida' }, 400);
  }
  return c.json({ ok: true, affected: ids.length });
});

leadRoutes.patch('/:id', async (c) => {
  const body = await c.req.json();
  await updateLead(c.req.param('id'), body);
  const updated = await getLead(c.req.param('id'));
  return c.json(updated);
});
