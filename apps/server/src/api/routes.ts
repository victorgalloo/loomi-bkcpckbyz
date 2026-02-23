import { Hono } from 'hono';
import { authMiddleware } from './middleware.js';
import conversations from './conversations.js';
import leads from './leads.js';
import settings from './settings.js';
import whatsapp from './whatsapp.js';
import handoff from './handoff.js';
import testChat from './test-chat.js';
import * as db from '../db/queries.js';
import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';

const api = new Hono();

// ============================================================================
// Public routes (no auth required)
// ============================================================================

// POST /api/auth/signup — Create org + profile
api.post('/auth/signup', async (c) => {
  const body = await c.req.json<{
    email: string;
    password: string;
    full_name: string;
    business_name: string;
  }>();

  if (!body.email || !body.password || !body.business_name) {
    return c.json({ error: 'Email, contraseña y nombre del negocio son requeridos' }, 400);
  }

  try {
    // Create auth user via Supabase
    const supabaseAuth = createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: authData, error: authError } = await supabaseAuth.auth.signUp({
      email: body.email,
      password: body.password,
    });

    if (authError || !authData.user) {
      return c.json({ error: authError?.message ?? 'Error al crear usuario' }, 400);
    }

    // Create organization
    const slug = body.business_name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      + '-' + Date.now().toString(36);

    const org = await db.createOrganization(body.business_name, slug);

    // Create profile linking user to org
    await db.createProfile(
      authData.user.id,
      org.id,
      body.full_name || null,
      'admin'
    );

    // Create default agent config
    await db.upsertAgentConfig(org.id, {
      business_name: body.business_name,
    });

    return c.json({
      user: authData.user,
      session: authData.session,
      organization: org,
    }, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error interno';
    return c.json({ error: message }, 500);
  }
});

// ============================================================================
// Protected routes (auth required)
// ============================================================================

api.use('/*', async (c, next) => {
  // Skip auth for the signup route (already handled above)
  const path = c.req.path;
  if (path === '/api/auth/signup') {
    return next();
  }
  return authMiddleware(c, next);
});

api.route('/conversations', conversations);
api.route('/leads', leads);
api.route('/settings', settings);
api.route('/whatsapp', whatsapp);
api.route('/handoffs', handoff);
api.route('/test', testChat);

export default api;
