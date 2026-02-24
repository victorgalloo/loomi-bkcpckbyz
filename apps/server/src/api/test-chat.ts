import { Hono } from 'hono';
import { getOrCreateDefaultOrg, getAgentConfig, getOrCreateConversation, addMessage, getOrCreateLead, updateLead, updateLeadScore, createHandoff, updateConversation } from '../db/queries.js';
import { generateResponse } from '../ai/engine.js';
import { generateDemoResponse } from '../ai/demo-engine.js';
import { logger } from '../logger.js';

export const testChatRoutes = new Hono();

// Demo mode — Loomi selling itself, no config needed
testChatRoutes.post('/demo', async (c) => {
  const { message, conversation_id } = await c.req.json();
  if (!message) return c.json({ error: 'Mensaje requerido' }, 400);

  try {
    const res = await generateDemoResponse(message, conversation_id);
    return c.json(res);
  } catch (error) {
    logger.error({ error }, 'Demo chat error');
    return c.json({ error: 'Error al procesar el mensaje' }, 500);
  }
});

testChatRoutes.post('/chat', async (c) => {
  const { message, conversation_id } = await c.req.json();
  if (!message) return c.json({ error: 'Mensaje requerido' }, 400);

  const org = await getOrCreateDefaultOrg();
  const agentConfig = await getAgentConfig(org.id);
  if (!agentConfig) return c.json({ error: 'Configura tu agente primero' }, 400);

  const phoneNumber = conversation_id || `test-${Date.now()}`;
  const conv = await getOrCreateConversation(org.id, phoneNumber, 'Usuario de Prueba');

  await addMessage(conv.id, 'user', message);

  const lead = await getOrCreateLead(org.id, conv.id, phoneNumber);

  try {
    const aiResponse = await generateResponse(agentConfig, conv.id);

    await addMessage(conv.id, 'assistant', aiResponse.reply, undefined, {
      extracted_info: aiResponse.extracted_info,
      lead_score_delta: aiResponse.lead_score_delta,
    });

    // Update lead with extracted info
    const info = aiResponse.extracted_info;
    const leadUpdate: Record<string, any> = {};
    if (info.name) leadUpdate.name = info.name;
    if (info.email) leadUpdate.email = info.email;
    if (info.company) leadUpdate.company = info.company;
    if (info.company_size) leadUpdate.company_size = info.company_size;
    if (info.budget) leadUpdate.budget = info.budget;
    if (info.timeline) leadUpdate.timeline = info.timeline;
    if (info.interest) leadUpdate.interest = info.interest;
    if (info.pain_points) leadUpdate.pain_points = info.pain_points;
    if (Object.keys(leadUpdate).length > 0) await updateLead(lead.id, leadUpdate);

    if (aiResponse.lead_score_delta !== 0) await updateLeadScore(lead.id, aiResponse.lead_score_delta);

    if (aiResponse.conversation_summary) {
      await updateConversation(conv.id, { summary: aiResponse.conversation_summary } as any);
    }

    if (aiResponse.needs_handoff && aiResponse.handoff_reason) {
      await createHandoff(org.id, conv.id, aiResponse.handoff_reason);
    }

    return c.json({
      reply: aiResponse.reply,
      conversation_id: conv.phone_number,
      extracted_info: aiResponse.extracted_info,
      lead_score: lead.score + aiResponse.lead_score_delta,
      needs_handoff: aiResponse.needs_handoff,
    });
  } catch (error) {
    logger.error({ error }, 'Test chat error');
    return c.json({ error: 'Error al procesar el mensaje' }, 500);
  }
});
