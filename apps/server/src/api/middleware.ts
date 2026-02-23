import { createMiddleware } from 'hono/factory';
import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';
import * as db from '../db/queries.js';

export interface AuthContext {
  userId: string;
  organizationId: string;
}

// Augment Hono's context
declare module 'hono' {
  interface ContextVariableMap {
    auth: AuthContext;
  }
}

export const authMiddleware = createMiddleware(async (c, next) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return c.json({ error: 'Token de autorización requerido' }, 401);
  }

  const token = authHeader.slice(7);

  try {
    // Verify the JWT with Supabase
    const supabaseAuth = createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: { user }, error } = await supabaseAuth.auth.getUser(token);

    if (error || !user) {
      return c.json({ error: 'Token inválido o expirado' }, 401);
    }

    // Get user's profile with org_id
    const profile = await db.getProfile(user.id);
    if (!profile?.organization_id) {
      return c.json({ error: 'Usuario no pertenece a ninguna organización' }, 403);
    }

    c.set('auth', {
      userId: user.id,
      organizationId: profile.organization_id,
    });

    await next();
  } catch {
    return c.json({ error: 'Error de autenticación' }, 401);
  }
});
