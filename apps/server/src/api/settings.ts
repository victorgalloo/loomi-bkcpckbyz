import { Hono } from 'hono';
import { getAgentConfig, upsertAgentConfig } from '../db/queries.js';
import { getAuth } from './middleware.js';
import { sanitizeObject } from '../utils/sanitize.js';

export const settingsRoutes = new Hono();

settingsRoutes.get('/', async (c) => {
  const { orgId } = getAuth(c);
  const agentConfig = await getAgentConfig(orgId);
  return c.json({ agent_config: agentConfig });
});

settingsRoutes.put('/', async (c) => {
  const { orgId } = getAuth(c);
  const body = await c.req.json();
  const sanitized = sanitizeObject(body, ['business_name', 'business_description', 'custom_personality', 'after_hours_message', 'target_audience']);
  const updated = await upsertAgentConfig(orgId, sanitized);
  return c.json(updated);
});

settingsRoutes.put('/agent', async (c) => {
  const { orgId } = getAuth(c);
  const body = await c.req.json();
  const sanitized = sanitizeObject(body, ['business_name', 'business_description', 'custom_personality', 'after_hours_message', 'target_audience']);
  const updated = await upsertAgentConfig(orgId, sanitized);
  return c.json(updated);
});
