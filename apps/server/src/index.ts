import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { config } from './config.js';
import { logger } from './logger.js';
import { sessionManager } from './whatsapp/session-manager.js';
import api from './api/routes.js';

const app = new Hono();

// CORS
app.use(
  '*',
  cors({
    origin: config.NODE_ENV === 'production'
      ? ['https://*.vercel.app']
      : ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
  })
);

// Health check (no auth)
app.get('/health', (c) =>
  c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    env: config.NODE_ENV,
  })
);

// Mount API routes
app.route('/api', api);

// 404 fallback
app.notFound((c) =>
  c.json({ error: 'Ruta no encontrada' }, 404)
);

// Global error handler
app.onError((err, c) => {
  logger.error({ err }, 'Error no manejado');
  return c.json({ error: 'Error interno del servidor' }, 500);
});

// Start server
const port = config.PORT;

serve({ fetch: app.fetch, port }, (info) => {
  logger.info(`🚀 Loomi server corriendo en http://localhost:${info.port}`);

  // Restore WhatsApp sessions after server starts
  sessionManager.restoreAllSessions().catch((error) => {
    logger.error({ error }, 'Error al restaurar sesiones WhatsApp al iniciar');
  });
});
