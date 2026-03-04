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
    // Profile doesn't exist yet — the DB trigger (handle_new_user) should have created it
    // on auth.users INSERT. Retry the lookup in case of race condition.
    // If still missing, create manually as fallback.
    await new Promise(r => setTimeout(r, 500)); // Brief wait for trigger

    const { data: retryProfile } = await sb()
      .from('profiles')
      .select('organization_id')
      .eq('id', user.id)
      .single();

    if (retryProfile?.organization_id) {
      orgId = retryProfile.organization_id;
    } else {
      // Before creating a new org, check if the user has a pending team invite.
      // If so, add them to the invited org instead of creating a new one.
      const { data: pendingInvite } = await sb()
        .from('team_invites')
        .select('*')
        .eq('email', user.email)
        .eq('status', 'pending')
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (pendingInvite) {
        orgId = pendingInvite.organization_id;
        const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Usuario';

        await sb()
          .from('profiles')
          .upsert({
            id: user.id,
            organization_id: orgId,
            full_name: fullName,
            email: user.email,
            role: pendingInvite.role,
            onboarding_completed: true,
          });

        await sb().from('team_invites').update({ status: 'accepted' }).eq('id', pendingInvite.id);
        logger.info({ userId: user.id, orgId, email: user.email, role: pendingInvite.role }, 'New user auto-joined team via pending invite');
      } else {
        // No pending invite — create org + profile manually (trigger might have failed)
        const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Usuario';
        const orgName = `${fullName}'s Business`;
        const slug = `org-${user.id.slice(0, 8)}`;

        const { data: org, error: orgErr } = await sb()
          .from('organizations')
          .insert({ name: orgName, slug })
          .select()
          .single();

        if (orgErr) {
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

          await sb()
            .from('profiles')
            .upsert({
              id: user.id,
              organization_id: orgId,
              full_name: fullName,
              role: 'admin',
              onboarding_completed: false,
            });

          await sb()
            .from('agent_configs')
            .insert({
              organization_id: orgId,
              business_name: orgName,
              language: 'es-MX',
            });

          logger.info({ userId: user.id, orgId, email: user.email }, 'New user onboarded (fallback)');
        }
      }
    }
  }

  c.set('auth', { userId: user.id, orgId, email: user.email || '' } as AuthContext);
  await next();
}

/** Helper to get auth context from Hono context */
export function getAuth(c: Context): AuthContext {
  return c.get('auth') as AuthContext;
}
