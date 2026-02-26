import { Hono } from 'hono';
import { authMiddleware } from './middleware.js';
import { rateLimitMiddleware } from './rate-limit.js';
import { conversationRoutes } from './conversations.js';
import { leadRoutes } from './leads.js';
import { settingsRoutes } from './settings.js';
import { handoffRoutes } from './handoff.js';
import { testChatRoutes } from './test-chat.js';
import { whatsappRoutes } from './whatsapp.js';
import { onboardingRoutes } from './onboarding.js';
import { analyticsRoutes } from './analytics.js';
import { broadcastRoutes } from './broadcast.js';
import { webhookRoutes } from './webhooks.js';
import { calendarRoutes } from './calendar.js';
import { teamRoutes } from './team.js';

export const apiRoutes = new Hono();

// Rate limiting applied before auth
apiRoutes.use('/*', rateLimitMiddleware);

// All API routes require authentication
apiRoutes.use('/*', authMiddleware);

apiRoutes.route('/conversations', conversationRoutes);
apiRoutes.route('/leads', leadRoutes);
apiRoutes.route('/settings', settingsRoutes);
apiRoutes.route('/handoffs', handoffRoutes);
apiRoutes.route('/test', testChatRoutes);
apiRoutes.route('/whatsapp', whatsappRoutes);
apiRoutes.route('/onboarding', onboardingRoutes);
apiRoutes.route('/analytics', analyticsRoutes);
apiRoutes.route('/broadcast', broadcastRoutes);
apiRoutes.route('/webhooks', webhookRoutes);
apiRoutes.route('/calendar', calendarRoutes);
apiRoutes.route('/team', teamRoutes);
