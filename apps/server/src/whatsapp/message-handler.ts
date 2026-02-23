import { conversationService } from '../services/conversation.js';
import * as db from '../db/queries.js';
import { logger } from '../logger.js';
import type { AgentConfig } from '@loomi/shared';

export interface IncomingMessage {
  orgId: string;
  phoneNumber: string;
  contactName: string | null;
  messageText: string;
  whatsappMessageId: string;
}

export async function handleIncomingMessage(
  msg: IncomingMessage,
  agentConfig: AgentConfig,
  sendReply: (phoneNumber: string, text: string) => Promise<void>
): Promise<void> {
  const { orgId, phoneNumber, contactName, messageText, whatsappMessageId } = msg;

  try {
    // Find or create conversation and lead
    const conversation = await conversationService.findOrCreate(
      orgId,
      phoneNumber,
      contactName
    );

    // Process the message through AI (handles dedup, rate limiting, business hours, etc.)
    const aiResponse = await conversationService.processIncomingMessage(
      orgId,
      conversation,
      messageText,
      whatsappMessageId,
      agentConfig
    );

    // Send the AI reply back via WhatsApp
    if (aiResponse?.reply) {
      await sendReply(phoneNumber, aiResponse.reply);
    }
  } catch (error) {
    logger.error(
      { error, orgId, phoneNumber, whatsappMessageId },
      'Error al procesar mensaje entrante'
    );
  }
}
