import { Hono } from 'hono';
import { getAuth } from './middleware.js';
import { getSupabase } from '../db/client.js';

const sb = () => getSupabase();

export const analyticsRoutes = new Hono();

analyticsRoutes.get('/', async (c) => {
  const { orgId } = getAuth(c);

  const [convos, leads, handoffs] = await Promise.all([
    sb().from('conversations').select('id, status, created_at', { count: 'exact' }).eq('organization_id', orgId),
    sb().from('leads').select('id, score, status', { count: 'exact' }).eq('organization_id', orgId),
    sb().from('handoffs').select('id', { count: 'exact' }).eq('organization_id', orgId),
  ]);

  const totalConversations = convos.count ?? 0;
  const activeConversations = (convos.data ?? []).filter(c => c.status === 'active').length;
  const totalLeads = leads.count ?? 0;
  const qualifiedLeads = (leads.data ?? []).filter(l => l.score > 50).length;
  const totalHandoffs = handoffs.count ?? 0;
  const handoffRate = totalConversations > 0 ? Math.round((totalHandoffs / totalConversations) * 100) : 0;
  const avgLeadScore = totalLeads > 0
    ? Math.round((leads.data ?? []).reduce((sum, l) => sum + (l.score || 0), 0) / totalLeads)
    : 0;

  // Conversations by day (last 30 days)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const { data: recentConvos } = await sb()
    .from('conversations')
    .select('created_at')
    .eq('organization_id', orgId)
    .gte('created_at', thirtyDaysAgo);

  const byDay: Record<string, number> = {};
  for (const conv of recentConvos ?? []) {
    const date = conv.created_at.slice(0, 10);
    byDay[date] = (byDay[date] || 0) + 1;
  }
  const conversationsByDay = Object.entries(byDay)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Leads by status
  const statusCount: Record<string, number> = {};
  for (const lead of leads.data ?? []) {
    statusCount[lead.status] = (statusCount[lead.status] || 0) + 1;
  }
  const leadsByStatus = Object.entries(statusCount).map(([status, count]) => ({ status, count }));

  return c.json({
    total_conversations: totalConversations,
    active_conversations: activeConversations,
    total_leads: totalLeads,
    qualified_leads: qualifiedLeads,
    total_handoffs: totalHandoffs,
    handoff_rate: handoffRate,
    avg_lead_score: avgLeadScore,
    conversations_by_day: conversationsByDay,
    leads_by_status: leadsByStatus,
  });
});
