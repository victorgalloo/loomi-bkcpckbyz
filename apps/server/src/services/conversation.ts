import * as db from '../db/queries.js';
import { generateResponse } from '../ai/engine.js';
import { leadService } from './lead.js';
import { handoffService } from './handoff.js';
import { logger } from '../logger.js';
import type { AgentConfig, Conversation, AIResponse } from '@loomi/shared';

// Per-conversation debounce tracking (rate limit: 1 AI response per 2 seconds)
const lastResponseTime = new Map<string, number>();
const DEBOUNCE_MS = 2000;

export const conversationService = {
  async findOrCreate(
    orgId: string,
    phoneNumber: string,
    contactName: string | null
  ): Promise<Conversation> {
    const existing = await db.getConversationByPhone(orgId, phoneNumber);
    if (existing) {
      // Update contact name if we have a new one
      if (contactName && contactName !== existing.contact_name) {
        return db.updateConversation(existing.id, { contact_name: contactName });
      }
      return existing;
    }

    const conversation = await db.createConversation(orgId, phoneNumber, contactName);

    // Create a lead for this new conversation
    const lead = await db.createLead(orgId, conversation.id, phoneNumber);
    await db.updateConversation(conversation.id, { lead_id: lead.id });

    return { ...conversation, lead_id: lead.id };
  },

  async processIncomingMessage(
    orgId: string,
    conversation: Conversation,
    messageText: string,
    whatsappMessageId: string,
    agentConfig: AgentConfig
  ): Promise<AIResponse | null> {
    // Deduplication check
    const isDuplicate = await db.messageExistsByWhatsAppId(whatsappMessageId);
    if (isDuplicate) {
      logger.debug({ whatsappMessageId }, 'Mensaje duplicado ignorado');
      return null;
    }

    // If conversation is in handoff mode, just save the message — don't call AI
    if (conversation.status === 'handoff') {
      await db.createMessage(conversation.id, 'user', messageText, whatsappMessageId);
      await db.updateConversation(conversation.id, {});
      logger.info({ conversationId: conversation.id }, 'Mensaje guardado (conversación en handoff)');
      return null;
    }

    // Rate limiting: debounce rapid messages
    const now = Date.now();
    const lastTime = lastResponseTime.get(conversation.id) ?? 0;
    if (now - lastTime < DEBOUNCE_MS) {
      // Still save the message but don't generate a new AI response
      await db.createMessage(conversation.id, 'user', messageText, whatsappMessageId);
      logger.debug({ conversationId: conversation.id }, 'Mensaje debounced (muy rápido)');
      return null;
    }

    // Save the incoming user message
    await db.createMessage(conversation.id, 'user', messageText, whatsappMessageId);

    // Check business hours
    if (!isWithinBusinessHours(agentConfig)) {
      const afterHoursReply = agentConfig.after_hours_message;
      await db.createMessage(conversation.id, 'assistant', afterHoursReply);
      return {
        reply: afterHoursReply,
        extracted_info: {
          name: null, email: null, company: null, company_size: null,
          budget: null, timeline: null, interest: null, pain_points: null,
        },
        lead_score_delta: 0,
        needs_handoff: false,
        handoff_reason: null,
        conversation_summary: null,
      };
    }

    // Generate AI response
    lastResponseTime.set(conversation.id, now);
    const aiResponse = await generateResponse(agentConfig, conversation.id);

    // Save the assistant's reply
    await db.createMessage(conversation.id, 'assistant', aiResponse.reply, undefined, {
      extracted_info: aiResponse.extracted_info,
      lead_score_delta: aiResponse.lead_score_delta,
      needs_handoff: aiResponse.needs_handoff,
    });

    // Update conversation summary
    if (aiResponse.conversation_summary) {
      await db.updateConversation(conversation.id, {
        summary: aiResponse.conversation_summary,
      });
    }

    // Update lead info
    if (conversation.lead_id) {
      await leadService.updateFromAI(
        conversation.lead_id,
        aiResponse.extracted_info,
        aiResponse.lead_score_delta
      );
    }

    // Handle handoff if needed
    if (aiResponse.needs_handoff) {
      await handoffService.create(
        orgId,
        conversation.id,
        aiResponse.handoff_reason
      );
    }

    return aiResponse;
  },
};

function isWithinBusinessHours(config: AgentConfig): boolean {
  const now = new Date();

  // Get current time in the org's timezone
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: config.timezone,
    hour: 'numeric',
    hour12: false,
  });
  const currentHour = parseInt(formatter.format(now), 10);

  return currentHour >= config.business_hours_start && currentHour < config.business_hours_end;
}
