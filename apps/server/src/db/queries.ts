import { supabase } from './client.js';
import type {
  Organization,
  Profile,
  WhatsAppSession,
  AgentConfig,
  Conversation,
  Message,
  Lead,
  Handoff,
  ConversationWithLastMessage,
  ConversationDetail,
  ExtractedLeadInfo,
} from '@loomi/shared';

// ============================================================================
// Organizations
// ============================================================================

export async function getOrganization(id: string): Promise<Organization | null> {
  const { data } = await supabase
    .from('organizations')
    .select('*')
    .eq('id', id)
    .single();
  return data;
}

export async function createOrganization(name: string, slug: string): Promise<Organization> {
  const { data, error } = await supabase
    .from('organizations')
    .insert({ name, slug })
    .select()
    .single();
  if (error) throw new Error(`Error al crear organización: ${error.message}`);
  return data;
}

// ============================================================================
// Profiles
// ============================================================================

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  return data;
}

export async function createProfile(
  userId: string,
  organizationId: string,
  fullName: string | null,
  role: Profile['role'] = 'admin'
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .insert({
      id: userId,
      organization_id: organizationId,
      full_name: fullName,
      role,
    })
    .select()
    .single();
  if (error) throw new Error(`Error al crear perfil: ${error.message}`);
  return data;
}

// ============================================================================
// WhatsApp Sessions
// ============================================================================

export async function getWhatsAppSession(orgId: string): Promise<WhatsAppSession | null> {
  const { data } = await supabase
    .from('whatsapp_sessions')
    .select('*')
    .eq('organization_id', orgId)
    .single();
  return data;
}

export async function upsertWhatsAppSession(
  orgId: string,
  updates: Partial<Omit<WhatsAppSession, 'id' | 'organization_id' | 'created_at' | 'updated_at'>>
): Promise<WhatsAppSession> {
  const { data, error } = await supabase
    .from('whatsapp_sessions')
    .upsert(
      { organization_id: orgId, ...updates },
      { onConflict: 'organization_id' }
    )
    .select()
    .single();
  if (error) throw new Error(`Error al actualizar sesión WhatsApp: ${error.message}`);
  return data;
}

export async function getAllConnectedSessions(): Promise<WhatsAppSession[]> {
  const { data, error } = await supabase
    .from('whatsapp_sessions')
    .select('*')
    .eq('status', 'connected');
  if (error) throw new Error(`Error al cargar sesiones: ${error.message}`);
  return data ?? [];
}

// ============================================================================
// Agent Config
// ============================================================================

export async function getAgentConfig(orgId: string): Promise<AgentConfig | null> {
  const { data } = await supabase
    .from('agent_configs')
    .select('*')
    .eq('organization_id', orgId)
    .single();
  return data;
}

export async function upsertAgentConfig(
  orgId: string,
  updates: Partial<Omit<AgentConfig, 'id' | 'organization_id' | 'created_at' | 'updated_at'>>
): Promise<AgentConfig> {
  const { data, error } = await supabase
    .from('agent_configs')
    .upsert(
      { organization_id: orgId, ...updates },
      { onConflict: 'organization_id' }
    )
    .select()
    .single();
  if (error) throw new Error(`Error al actualizar configuración del agente: ${error.message}`);
  return data;
}

// ============================================================================
// Conversations
// ============================================================================

export async function getConversation(id: string): Promise<Conversation | null> {
  const { data } = await supabase
    .from('conversations')
    .select('*')
    .eq('id', id)
    .single();
  return data;
}

export async function getConversationByPhone(
  orgId: string,
  phoneNumber: string
): Promise<Conversation | null> {
  const { data } = await supabase
    .from('conversations')
    .select('*')
    .eq('organization_id', orgId)
    .eq('phone_number', phoneNumber)
    .single();
  return data;
}

export async function createConversation(
  orgId: string,
  phoneNumber: string,
  contactName: string | null
): Promise<Conversation> {
  const { data, error } = await supabase
    .from('conversations')
    .insert({
      organization_id: orgId,
      phone_number: phoneNumber,
      contact_name: contactName,
    })
    .select()
    .single();
  if (error) throw new Error(`Error al crear conversación: ${error.message}`);
  return data;
}

export async function updateConversation(
  id: string,
  updates: Partial<Pick<Conversation, 'status' | 'lead_id' | 'summary' | 'metadata' | 'contact_name'>>
): Promise<Conversation> {
  const { data, error } = await supabase
    .from('conversations')
    .update({ ...updates, last_message_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(`Error al actualizar conversación: ${error.message}`);
  return data;
}

export async function listConversations(
  orgId: string,
  opts: { status?: string; page?: number; perPage?: number } = {}
): Promise<{ data: ConversationWithLastMessage[]; total: number }> {
  const page = opts.page ?? 1;
  const perPage = opts.perPage ?? 25;
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  let query = supabase
    .from('conversations')
    .select('*, lead:leads(*)', { count: 'exact' })
    .eq('organization_id', orgId)
    .order('last_message_at', { ascending: false })
    .range(from, to);

  if (opts.status) {
    query = query.eq('status', opts.status);
  }

  const { data, count, error } = await query;
  if (error) throw new Error(`Error al listar conversaciones: ${error.message}`);

  const conversations = data ?? [];

  // Fetch last message for each conversation
  const withLastMessage: ConversationWithLastMessage[] = await Promise.all(
    conversations.map(async (conv: Record<string, unknown>) => {
      const { data: msgs } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conv.id)
        .order('created_at', { ascending: false })
        .limit(1);

      const { lead, ...conversation } = conv;
      return {
        ...conversation,
        last_message: msgs?.[0] ?? undefined,
        lead: lead ?? undefined,
      } as ConversationWithLastMessage;
    })
  );

  return { data: withLastMessage, total: count ?? 0 };
}

export async function getConversationDetail(id: string): Promise<ConversationDetail | null> {
  const { data: conv } = await supabase
    .from('conversations')
    .select('*')
    .eq('id', id)
    .single();

  if (!conv) return null;

  const [messagesResult, leadResult, handoffResult] = await Promise.all([
    supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', id)
      .order('created_at', { ascending: true }),
    conv.lead_id
      ? supabase.from('leads').select('*').eq('id', conv.lead_id).single()
      : Promise.resolve({ data: null }),
    supabase
      .from('handoffs')
      .select('*')
      .eq('conversation_id', id)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(1)
      .single(),
  ]);

  return {
    ...conv,
    messages: messagesResult.data ?? [],
    lead: leadResult.data,
    handoff: handoffResult.data,
  } as ConversationDetail;
}

// ============================================================================
// Messages
// ============================================================================

export async function createMessage(
  conversationId: string,
  role: Message['role'],
  content: string,
  whatsappMessageId?: string,
  metadata?: Record<string, unknown>
): Promise<Message> {
  const { data, error } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      role,
      content,
      whatsapp_message_id: whatsappMessageId ?? null,
      metadata: metadata ?? {},
    })
    .select()
    .single();
  if (error) throw new Error(`Error al crear mensaje: ${error.message}`);
  return data;
}

export async function getRecentMessages(
  conversationId: string,
  limit: number = 20
): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Error al cargar mensajes: ${error.message}`);
  return (data ?? []).reverse();
}

export async function messageExistsByWhatsAppId(whatsappMessageId: string): Promise<boolean> {
  const { data } = await supabase
    .from('messages')
    .select('id')
    .eq('whatsapp_message_id', whatsappMessageId)
    .limit(1);
  return (data?.length ?? 0) > 0;
}

// ============================================================================
// Leads
// ============================================================================

export async function getLead(id: string): Promise<Lead | null> {
  const { data } = await supabase
    .from('leads')
    .select('*')
    .eq('id', id)
    .single();
  return data;
}

export async function getLeadByPhone(orgId: string, phoneNumber: string): Promise<Lead | null> {
  const { data } = await supabase
    .from('leads')
    .select('*')
    .eq('organization_id', orgId)
    .eq('phone_number', phoneNumber)
    .single();
  return data;
}

export async function createLead(
  orgId: string,
  conversationId: string,
  phoneNumber: string
): Promise<Lead> {
  const { data, error } = await supabase
    .from('leads')
    .insert({
      organization_id: orgId,
      conversation_id: conversationId,
      phone_number: phoneNumber,
    })
    .select()
    .single();
  if (error) throw new Error(`Error al crear lead: ${error.message}`);
  return data;
}

export async function updateLead(
  id: string,
  updates: Partial<Omit<Lead, 'id' | 'organization_id' | 'created_at' | 'updated_at'>>
): Promise<Lead> {
  const { data, error } = await supabase
    .from('leads')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(`Error al actualizar lead: ${error.message}`);
  return data;
}

export async function mergeLeadInfo(
  id: string,
  info: ExtractedLeadInfo
): Promise<Lead> {
  const lead = await getLead(id);
  if (!lead) throw new Error('Lead no encontrado');

  const updates: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(info)) {
    if (value !== null && value !== undefined && value !== '') {
      updates[key] = value;
    }
  }

  if (Object.keys(updates).length === 0) return lead;

  return updateLead(id, updates);
}

export async function listLeads(
  orgId: string,
  opts: { status?: string; page?: number; perPage?: number; sortBy?: string; sortDir?: 'asc' | 'desc' } = {}
): Promise<{ data: Lead[]; total: number }> {
  const page = opts.page ?? 1;
  const perPage = opts.perPage ?? 25;
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;
  const sortBy = opts.sortBy ?? 'created_at';
  const sortDir = opts.sortDir ?? 'desc';

  let query = supabase
    .from('leads')
    .select('*', { count: 'exact' })
    .eq('organization_id', orgId)
    .order(sortBy, { ascending: sortDir === 'asc' })
    .range(from, to);

  if (opts.status) {
    query = query.eq('status', opts.status);
  }

  const { data, count, error } = await query;
  if (error) throw new Error(`Error al listar leads: ${error.message}`);
  return { data: data ?? [], total: count ?? 0 };
}

// ============================================================================
// Handoffs
// ============================================================================

export async function createHandoff(
  orgId: string,
  conversationId: string,
  reason: string | null
): Promise<Handoff> {
  const { data, error } = await supabase
    .from('handoffs')
    .insert({
      organization_id: orgId,
      conversation_id: conversationId,
      reason,
    })
    .select()
    .single();
  if (error) throw new Error(`Error al crear handoff: ${error.message}`);
  return data;
}

export async function getHandoff(id: string): Promise<Handoff | null> {
  const { data } = await supabase
    .from('handoffs')
    .select('*')
    .eq('id', id)
    .single();
  return data;
}

export async function listHandoffs(
  orgId: string,
  opts: { status?: string; page?: number; perPage?: number } = {}
): Promise<{ data: Handoff[]; total: number }> {
  const page = opts.page ?? 1;
  const perPage = opts.perPage ?? 25;
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  let query = supabase
    .from('handoffs')
    .select('*, conversation:conversations(*)', { count: 'exact' })
    .eq('organization_id', orgId)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (opts.status) {
    query = query.eq('status', opts.status);
  }

  const { data, count, error } = await query;
  if (error) throw new Error(`Error al listar handoffs: ${error.message}`);
  return { data: data ?? [], total: count ?? 0 };
}

export async function updateHandoff(
  id: string,
  updates: Partial<Pick<Handoff, 'status' | 'assigned_to' | 'resolved_at'>>
): Promise<Handoff> {
  const { data, error } = await supabase
    .from('handoffs')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(`Error al actualizar handoff: ${error.message}`);
  return data;
}
