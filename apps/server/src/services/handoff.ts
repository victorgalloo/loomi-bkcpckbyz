import * as db from '../db/queries.js';
import { logger } from '../logger.js';

export const handoffService = {
  async create(
    orgId: string,
    conversationId: string,
    reason: string | null
  ): Promise<void> {
    try {
      await db.createHandoff(orgId, conversationId, reason);
      await db.updateConversation(conversationId, { status: 'handoff' });
      logger.info({ orgId, conversationId, reason }, 'Handoff creado');
    } catch (error) {
      logger.error({ error, conversationId }, 'Error al crear handoff');
    }
  },

  async accept(handoffId: string, userId: string): Promise<void> {
    await db.updateHandoff(handoffId, {
      status: 'accepted',
      assigned_to: userId,
    });

    const handoff = await db.getHandoff(handoffId);
    if (handoff) {
      logger.info({ handoffId, userId }, 'Handoff aceptado');
    }
  },

  async resolve(handoffId: string): Promise<void> {
    const handoff = await db.getHandoff(handoffId);
    if (!handoff) throw new Error('Handoff no encontrado');

    await db.updateHandoff(handoffId, {
      status: 'resolved',
      resolved_at: new Date().toISOString(),
    });

    // Return conversation to active AI mode
    await db.updateConversation(handoff.conversation_id, { status: 'active' });
    logger.info({ handoffId }, 'Handoff resuelto');
  },
};
