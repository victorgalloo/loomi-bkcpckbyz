import { Hono } from 'hono';
import { getAgentConfig, upsertAgentConfig, getOrCreateDefaultOrg } from '../db/queries.js';

export const settingsRoutes = new Hono();

settingsRoutes.get('/', async (c) => {
  const org = await getOrCreateDefaultOrg();
  const agentConfig = await getAgentConfig(org.id);
  return c.json({ organization: org, agent_config: agentConfig });
});

settingsRoutes.put('/agent', async (c) => {
  const org = await getOrCreateDefaultOrg();
  const body = await c.req.json();
  const updated = await upsertAgentConfig(org.id, body);
  return c.json(updated);
});
