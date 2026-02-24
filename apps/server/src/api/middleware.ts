import { Context, Next } from 'hono';
import { getSupabase } from '../db/client.js';
import { logger } from '../logger.js';

const sb = () => getSupabase();

export interface AuthContext {
  userId: string;
  orgId: string;
  email: string;
}

/**
 * Middleware: verify Supabase JWT, resolve user's org (create if first login).
 * Sets c.set('auth', { userId, orgId, email }) for downstream routes.
 */
export async function authMiddleware(c: Context, next: Next) {
  const authHeader = c.req.header('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return c.json({ error: 'No autorizado — token requerido' }, 401);
  }

  const token = authHeader.slice(7);

  // Verify JWT with Supabase
  const { data: { user }, error } = await sb().auth.getUser(token);
  if (error || !user) {
    logger.debug({ error: error?.message }, 'Auth failed');
    return c.json({ error: 'Token inválido o expirado' }, 401);
  }

  // Look up user's profile → org
  const { data: profile } = await sb()
    .from('profiles')
    .select('organization_id')
    .eq('id', user.id)
    .single();

  let orgId: string;

  if (profile?.organization_id) {
    orgId = profile.organization_id;
  } else {
    // First login — create org + profile
    const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Usuario';
    const orgName = `${fullName}'s Business`;
    const slug = `org-${user.id.slice(0, 8)}`;

    const { data: org, error: orgErr } = await sb()
      .from('organizations')
      .insert({ name: orgName, slug })
      .select()
      .single();

    if (orgErr) {
      // Might already exist (race condition) — try to find it
      const { data: existing } = await sb()
        .from('profiles')
        .select('organization_id')
        .eq('id', user.id)
        .single();
      if (existing?.organization_id) {
        orgId = existing.organization_id;
      } else {
        logger.error({ error: orgErr }, 'Failed to create org');
        return c.json({ error: 'Error creando organización' }, 500);
      }
    } else {
      orgId = org.id;

      // Create profile
      await sb()
        .from('profiles')
        .upsert({
          id: user.id,
          organization_id: orgId,
          full_name: fullName,
          role: 'admin',
        });

      // Create default agent config
      await sb()
        .from('agent_configs')
        .insert({
          organization_id: orgId,
          business_name: orgName,
          language: 'es-MX',
        });

      logger.info({ userId: user.id, orgId, email: user.email }, 'New user onboarded');
    }
  }

  c.set('auth', { userId: user.id, orgId, email: user.email || '' } as AuthContext);
  await next();
}

/** Helper to get auth context from Hono context */
export function getAuth(c: Context): AuthContext {
  return c.get('auth') as AuthContext;
}
