import * as db from '../db/queries.js';
import { logger } from '../logger.js';
import type { ExtractedLeadInfo } from '@loomi/shared';

export const leadService = {
  async updateFromAI(
    leadId: string,
    extractedInfo: ExtractedLeadInfo,
    scoreDelta: number
  ): Promise<void> {
    try {
      // Merge extracted info (only non-null values)
      await db.mergeLeadInfo(leadId, extractedInfo);

      // Update score
      if (scoreDelta !== 0) {
        const lead = await db.getLead(leadId);
        if (lead) {
          const newScore = Math.max(0, Math.min(100, lead.score + scoreDelta));
          const updates: Record<string, unknown> = { score: newScore };

          // Auto-update status based on score thresholds
          if (newScore >= 60 && lead.status === 'new') {
            updates.status = 'qualified';
          }

          await db.updateLead(leadId, updates);
        }
      }
    } catch (error) {
      logger.error({ error, leadId }, 'Error al actualizar lead desde AI');
    }
  },
};
