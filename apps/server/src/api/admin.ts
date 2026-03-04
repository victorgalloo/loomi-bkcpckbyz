import { Hono } from 'hono';
import { getSupabase } from '../db/client.js';
import { getAuth } from './middleware.js';
import { logger } from '../logger.js';

const sb = () => getSupabase();

export const adminRoutes = new Hono();

// Superadmin guard
adminRoutes.use('/*', async (c, next) => {
  const auth = getAuth(c);
  const { data: profile } = await sb()
    .from('profiles')
    .select('is_superadmin')
    .eq('id', auth.userId)
    .single();

  if (!profile?.is_superadmin) {
    return c.json({ error: 'No autorizado' }, 403);
  }
  return next();
});

// GET /admin/accounts — list all organizations with their users
adminRoutes.get('/accounts', async (c) => {
  const { data: orgs, error } = await sb()
    .from('organizations')
    .select(`
      id, name, slug, plan, trial_ends_at, created_at, updated_at,
      profiles ( id, full_name, role, created_at ),
      agent_configs ( business_name, industry ),
      whatsapp_sessions ( status, phone_number, last_connected_at )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    logger.error({ error }, 'Admin: failed to list accounts');
    return c.json({ error: 'Error fetching accounts' }, 500);
  }

  // Enrich with trial status
  const now = new Date();
  const enriched = (orgs || []).map(org => ({
    ...org,
    trialActive: org.plan === 'free' && org.trial_ends_at && new Date(org.trial_ends_at) > now,
    trialExpired: org.plan === 'free' && org.trial_ends_at && new Date(org.trial_ends_at) <= now,
    daysRemaining: org.trial_ends_at
      ? Math.max(0, Math.ceil((new Date(org.trial_ends_at).getTime() - now.getTime()) / 86400000))
      : null,
  }));

  return c.json({ accounts: enriched });
});

// PATCH /admin/accounts/:orgId — update plan, trial, etc.
adminRoutes.patch('/accounts/:orgId', async (c) => {
  const orgId = c.req.param('orgId');
  const body = await c.req.json();
  const updates: Record<string, unknown> = {};

  if (body.plan) updates.plan = body.plan;
  if (body.trial_ends_at !== undefined) updates.trial_ends_at = body.trial_ends_at;
  updates.updated_at = new Date().toISOString();

  const { error } = await sb()
    .from('organizations')
    .update(updates)
    .eq('id', orgId);

  if (error) {
    logger.error({ error, orgId }, 'Admin: failed to update account');
    return c.json({ error: 'Error updating account' }, 500);
  }

  logger.info({ orgId, updates }, 'Admin: account updated');
  return c.json({ ok: true });
});

// POST /admin/accounts/:orgId/activate — set plan to pro (unlocks trial)
adminRoutes.post('/accounts/:orgId/activate', async (c) => {
  const orgId = c.req.param('orgId');
  const { error } = await sb()
    .from('organizations')
    .update({ plan: 'pro', updated_at: new Date().toISOString() })
    .eq('id', orgId);

  if (error) return c.json({ error: 'Error activating' }, 500);
  logger.info({ orgId }, 'Admin: account activated (pro)');
  return c.json({ ok: true });
});

// POST /admin/accounts/:orgId/deactivate — set plan back to free with expired trial
adminRoutes.post('/accounts/:orgId/deactivate', async (c) => {
  const orgId = c.req.param('orgId');
  const { error } = await sb()
    .from('organizations')
    .update({
      plan: 'free',
      trial_ends_at: new Date(0).toISOString(), // expired
      updated_at: new Date().toISOString(),
    })
    .eq('id', orgId);

  if (error) return c.json({ error: 'Error deactivating' }, 500);
  logger.info({ orgId }, 'Admin: account deactivated');
  return c.json({ ok: true });
});

// DELETE /admin/accounts/:orgId — delete an organization and all its data
adminRoutes.delete('/accounts/:orgId', async (c) => {
  const { userId } = getAuth(c);
  const orgId = c.req.param('orgId');

  // Prevent deleting your own org
  const { data: profile } = await sb()
    .from('profiles')
    .select('organization_id')
    .eq('id', userId)
    .single();
  if (profile?.organization_id === orgId) {
    return c.json({ error: 'No puedes eliminar tu propia organización' }, 400);
  }

  // Get all conversation IDs for this org to delete messages
  const { data: convs } = await sb()
    .from('conversations')
    .select('id')
    .eq('organization_id', orgId);
  const convIds = (convs || []).map(c => c.id);

  // Delete in order respecting foreign keys
  if (convIds.length > 0) {
    await sb().from('messages').delete().in('conversation_id', convIds);
    await sb().from('handoffs').delete().in('conversation_id', convIds);
    await sb().from('appointments').delete().in('conversation_id', convIds);
  }
  await sb().from('conversations').delete().eq('organization_id', orgId);
  await sb().from('leads').delete().eq('organization_id', orgId);
  await sb().from('broadcast_messages').delete().eq('organization_id', orgId);
  await sb().from('knowledge_documents').delete().eq('organization_id', orgId);
  await sb().from('webhook_subscriptions').delete().eq('organization_id', orgId);
  await sb().from('availability_rules').delete().eq('organization_id', orgId);
  await sb().from('team_invites').delete().eq('organization_id', orgId);
  await sb().from('whatsapp_sessions').delete().eq('organization_id', orgId);
  await sb().from('agent_configs').delete().eq('organization_id', orgId);
  await sb().from('profiles').delete().eq('organization_id', orgId);

  const { error } = await sb().from('organizations').delete().eq('id', orgId);
  if (error) {
    logger.error({ error, orgId }, 'Admin: failed to delete account');
    return c.json({ error: 'Error eliminando cuenta' }, 500);
  }

  logger.info({ orgId, deletedBy: userId }, 'Admin: account deleted');
  return c.json({ ok: true });
});

// POST /admin/accounts/:orgId/extend-trial — extend trial by N days
adminRoutes.post('/accounts/:orgId/extend-trial', async (c) => {
  const orgId = c.req.param('orgId');
  const { days } = await c.req.json();
  if (!days || days < 1) return c.json({ error: 'days required (>=1)' }, 400);

  const { data: org } = await sb()
    .from('organizations')
    .select('trial_ends_at')
    .eq('id', orgId)
    .single();

  const base = org?.trial_ends_at ? new Date(org.trial_ends_at) : new Date();
  const from = base < new Date() ? new Date() : base; // extend from now if already expired
  const newEnd = new Date(from.getTime() + days * 86400000);

  const { error } = await sb()
    .from('organizations')
    .update({ plan: 'free', trial_ends_at: newEnd.toISOString(), updated_at: new Date().toISOString() })
    .eq('id', orgId);

  if (error) return c.json({ error: 'Error extending trial' }, 500);
  logger.info({ orgId, days, newEnd }, 'Admin: trial extended');
  return c.json({ ok: true, trial_ends_at: newEnd.toISOString() });
});
