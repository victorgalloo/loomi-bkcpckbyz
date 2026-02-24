import { processIncomingMessage } from '../services/conversation.js';
import { logger } from '../logger.js';
import type { AgentConfig } from '@loomi/shared';

export interface IncomingMessage {
  orgId: string;
  phoneNumber: string;
  contactName?: string;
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
    const result = await processIncomingMessage(
      orgId,
      agentConfig,
      phoneNumber,
      messageText,
      contactName,
      whatsappMessageId
    );

    if (result.reply) {
      await sendReply(phoneNumber, result.reply);
    }
  } catch (error) {
    logger.error({ error, orgId, phoneNumber, whatsappMessageId }, 'Error processing incoming message');
  }
}
