import { Hono } from 'hono';
import * as db from '../db/queries.js';
import { generateResponse } from '../ai/engine.js';
import type { TestChatRequest, TestChatResponse } from '@loomi/shared';

const app = new Hono();

// POST /api/test/chat — Test mode: send message to AI without WhatsApp
app.post('/chat', async (c) => {
  const { organizationId } = c.get('auth');
  const body = await c.req.json<TestChatRequest>();

  if (!body.message?.trim()) {
    return c.json({ error: 'El mensaje no puede estar vacío' }, 400);
  }

  // Load agent config
  const agentConfig = await db.getAgentConfig(organizationId);
  if (!agentConfig) {
    return c.json({ error: 'Configuración del agente no encontrada. Completa la configuración primero.' }, 404);
  }

  // Find or create a test conversation
  const testPhone = `test-${organizationId}`;
  let conversation = await db.getConversationByPhone(organizationId, testPhone);

  if (body.conversation_id) {
    // Use existing conversation if provided
    const existing = await db.getConversation(body.conversation_id);
    if (existing && existing.organization_id === organizationId) {
      conversation = existing;
    }
  }

  if (!conversation) {
    conversation = await db.createConversation(organizationId, testPhone, 'Test User');
    const lead = await db.createLead(organizationId, conversation.id, testPhone);
    await db.updateConversation(conversation.id, { lead_id: lead.id });
    conversation.lead_id = lead.id;
  }

  // Save user message
  await db.createMessage(conversation.id, 'user', body.message.trim());

  // Generate AI response
  const aiResponse = await generateResponse(agentConfig, conversation.id);

  // Save assistant message
  await db.createMessage(conversation.id, 'assistant', aiResponse.reply, undefined, {
    extracted_info: aiResponse.extracted_info,
  });

  // Update lead info
  if (conversation.lead_id && aiResponse.extracted_info) {
    await db.mergeLeadInfo(conversation.lead_id, aiResponse.extracted_info);

    if (aiResponse.lead_score_delta !== 0) {
      const lead = await db.getLead(conversation.lead_id);
      if (lead) {
        const newScore = Math.max(0, Math.min(100, lead.score + aiResponse.lead_score_delta));
        await db.updateLead(conversation.lead_id, { score: newScore });
      }
    }
  }

  // Update conversation summary
  if (aiResponse.conversation_summary) {
    await db.updateConversation(conversation.id, {
      summary: aiResponse.conversation_summary,
    });
  }

  // Get current lead score
  const lead = conversation.lead_id ? await db.getLead(conversation.lead_id) : null;

  const response: TestChatResponse = {
    reply: aiResponse.reply,
    conversation_id: conversation.id,
    extracted_info: aiResponse.extracted_info,
    lead_score: lead?.score ?? 0,
  };

  return c.json(response);
});

// DELETE /api/test/chat/:conversationId — Reset test conversation
app.delete('/chat/:conversationId', async (c) => {
  const { organizationId } = c.get('auth');
  const conversationId = c.req.param('conversationId');

  const conversation = await db.getConversation(conversationId);
  if (!conversation || conversation.organization_id !== organizationId) {
    return c.json({ error: 'Conversación no encontrada' }, 404);
  }

  // Delete all messages in this conversation
  const { supabase } = await import('../db/client.js');
  await supabase
    .from('messages')
    .delete()
    .eq('conversation_id', conversationId);

  // Reset the lead if exists
  if (conversation.lead_id) {
    await db.updateLead(conversation.lead_id, {
      score: 0,
      status: 'new',
      name: null,
      email: null,
      company: null,
      company_size: null,
      budget: null,
      timeline: null,
      interest: null,
      pain_points: null,
    });
  }

  // Reset conversation summary
  await db.updateConversation(conversationId, { summary: null });

  return c.json({ message: 'Conversación de prueba reiniciada' });
});

export default app;
