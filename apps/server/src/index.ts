import dns from 'node:dns';
dns.setDefaultResultOrder('ipv4first');

import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger as honoLogger } from 'hono/logger';
import { config } from './config.js';
import { getOrCreateDefaultOrg, upsertAgentConfig, getAgentConfig } from './db/queries.js';
import { apiRoutes } from './api/routes.js';
import { logger } from './logger.js';

async function main() {
  const org = await getOrCreateDefaultOrg();
  if (!(await getAgentConfig(org.id))) {
    await upsertAgentConfig(org.id, { business_name: 'Mi Empresa' });
  }
  logger.info({ orgId: org.id }, 'Default org ready');

  const app = new Hono();

  app.use('*', cors({ origin: '*', credentials: true }));
  app.use('*', honoLogger());

  app.get('/health', (c) => c.json({ status: 'healthy', timestamp: new Date().toISOString() }));
  app.route('/api', apiRoutes);

  serve({ fetch: app.fetch, port: config.PORT, hostname: '0.0.0.0' }, (info) => {
    logger.info(`🚀 Loomi server on http://0.0.0.0:${info.port}`);
  });
}

main().catch((err) => { logger.error(err, 'Startup failed'); process.exit(1); });
