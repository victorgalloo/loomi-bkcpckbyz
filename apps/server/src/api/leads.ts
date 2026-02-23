import { Hono } from 'hono';
import * as db from '../db/queries.js';
import type { PaginatedResponse, Lead } from '@loomi/shared';

const app = new Hono();

// GET /api/leads — List leads (paginated, filterable)
app.get('/', async (c) => {
  const { organizationId } = c.get('auth');
  const status = c.req.query('status');
  const page = parseInt(c.req.query('page') ?? '1', 10);
  const perPage = parseInt(c.req.query('per_page') ?? '25', 10);
  const sortBy = c.req.query('sort_by') ?? 'created_at';
  const sortDir = (c.req.query('sort_dir') ?? 'desc') as 'asc' | 'desc';

  const { data, total } = await db.listLeads(organizationId, {
    status,
    page,
    perPage,
    sortBy,
    sortDir,
  });

  const response: PaginatedResponse<Lead> = {
    data,
    total,
    page,
    per_page: perPage,
    total_pages: Math.ceil(total / perPage),
  };

  return c.json(response);
});

// GET /api/leads/:id — Get lead detail
app.get('/:id', async (c) => {
  const { organizationId } = c.get('auth');
  const id = c.req.param('id');

  const lead = await db.getLead(id);
  if (!lead || lead.organization_id !== organizationId) {
    return c.json({ error: 'Lead no encontrado' }, 404);
  }

  return c.json(lead);
});

// PATCH /api/leads/:id — Update lead
app.patch('/:id', async (c) => {
  const { organizationId } = c.get('auth');
  const id = c.req.param('id');

  const lead = await db.getLead(id);
  if (!lead || lead.organization_id !== organizationId) {
    return c.json({ error: 'Lead no encontrado' }, 404);
  }

  const body = await c.req.json();

  // Only allow updating specific fields
  const allowedFields = [
    'name', 'email', 'company', 'company_size', 'budget',
    'timeline', 'interest', 'pain_points', 'score', 'status', 'notes',
  ] as const;

  const updates: Record<string, unknown> = {};
  for (const field of allowedFields) {
    if (field in body) {
      updates[field] = body[field];
    }
  }

  // Validate score range
  if (typeof updates.score === 'number') {
    updates.score = Math.max(0, Math.min(100, updates.score));
  }

  // Validate status
  const validStatuses = ['new', 'qualified', 'contacted', 'demo_scheduled', 'converted', 'lost'];
  if (updates.status && !validStatuses.includes(updates.status as string)) {
    return c.json({ error: 'Estado de lead inválido' }, 400);
  }

  const updated = await db.updateLead(id, updates);
  return c.json(updated);
});

export default app;
