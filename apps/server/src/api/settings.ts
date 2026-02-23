import { Hono } from 'hono';
import * as db from '../db/queries.js';

const app = new Hono();

// GET /api/settings — Get org settings + agent config
app.get('/', async (c) => {
  const { organizationId } = c.get('auth');

  const [org, agentConfig] = await Promise.all([
    db.getOrganization(organizationId),
    db.getAgentConfig(organizationId),
  ]);

  if (!org) {
    return c.json({ error: 'Organización no encontrada' }, 404);
  }

  return c.json({
    organization: org,
    agent_config: agentConfig,
  });
});

// PUT /api/settings — Update org settings
app.put('/', async (c) => {
  const { organizationId } = c.get('auth');
  const body = await c.req.json();

  // Update organization name/slug if provided
  if (body.name || body.slug) {
    const updates: Record<string, unknown> = {};
    if (body.name) updates.name = body.name;
    if (body.slug) updates.slug = body.slug;

    const { error } = await (await import('../db/client.js')).supabase
      .from('organizations')
      .update(updates)
      .eq('id', organizationId);

    if (error) {
      return c.json({ error: 'Error al actualizar organización' }, 500);
    }
  }

  const [org, agentConfig] = await Promise.all([
    db.getOrganization(organizationId),
    db.getAgentConfig(organizationId),
  ]);

  return c.json({
    organization: org,
    agent_config: agentConfig,
  });
});

// PUT /api/settings/agent — Update agent config
app.put('/agent', async (c) => {
  const { organizationId } = c.get('auth');
  const body = await c.req.json();

  const allowedFields = [
    'business_name', 'business_description', 'industry', 'target_audience',
    'website_url', 'products_services', 'faqs', 'tone', 'custom_personality',
    'language', 'sales_mode', 'qualification_questions', 'timezone',
    'business_hours_start', 'business_hours_end', 'after_hours_message',
    'system_prompt_override',
  ] as const;

  const updates: Record<string, unknown> = {};
  for (const field of allowedFields) {
    if (field in body) {
      updates[field] = body[field];
    }
  }

  // Validate tone
  if (updates.tone && !['casual', 'professional', 'custom'].includes(updates.tone as string)) {
    return c.json({ error: 'Tono inválido' }, 400);
  }

  // Validate sales_mode
  if (updates.sales_mode && !['schedule_demo', 'direct_close', 'lead_capture', 'flexible'].includes(updates.sales_mode as string)) {
    return c.json({ error: 'Modo de ventas inválido' }, 400);
  }

  // Validate business hours
  if (typeof updates.business_hours_start === 'number') {
    if (updates.business_hours_start < 0 || updates.business_hours_start > 23) {
      return c.json({ error: 'Hora de inicio inválida (0-23)' }, 400);
    }
  }
  if (typeof updates.business_hours_end === 'number') {
    if (updates.business_hours_end < 0 || updates.business_hours_end > 23) {
      return c.json({ error: 'Hora de fin inválida (0-23)' }, 400);
    }
  }

  const agentConfig = await db.upsertAgentConfig(organizationId, updates);
  return c.json(agentConfig);
});

export default app;
