import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.js';
import { buildSystemPrompt, buildCalendarContext } from './prompt-builder.js';
import { getAvailableSlots } from '../api/calendar.js';
import { parseAIResponse } from './lead-extractor.js';
import { getRecentMessages } from '../db/queries.js';
import type { AgentConfig, AIResponse } from '@loomi/shared';
import { logger } from '../logger.js';

// Support direct Anthropic, Databricks, and Azure AI Foundry
const isDatabricks = config.ANTHROPIC_BASE_URL?.includes('databricks');
const isAzureFoundry = config.ANTHROPIC_BASE_URL?.includes('services.ai.azure.com');

const anthropic = new Anthropic({
  apiKey: config.ANTHROPIC_API_KEY,
  ...(config.ANTHROPIC_BASE_URL ? { baseURL: config.ANTHROPIC_BASE_URL } : {}),
  defaultHeaders: {
    ...(isDatabricks ? {
      'Authorization': `Bearer ${config.ANTHROPIC_API_KEY}`,
      'x-databricks-disable-beta-headers': 'true',
    } : {}),
    ...(isAzureFoundry ? {
      'Authorization': `Bearer ${config.ANTHROPIC_API_KEY}`,
    } : {}),
  },
});

const MODEL = config.ANTHROPIC_MODEL;
const MAX_TOKENS = 1024;
const TEMPERATURE = 0.7;
const HISTORY_LIMIT = 20;

export async function generateResponse(
  agentConfig: AgentConfig,
  conversationId: string,
  orgId?: string
): Promise<AIResponse> {
  let systemPrompt = buildSystemPrompt(agentConfig);

  // Inject calendar context if org has availability configured
  if (orgId) {
    try {
      const slots = await getAvailableSlots(orgId, 7);
      if (slots.length > 0) {
        systemPrompt += buildCalendarContext(slots);
      }
    } catch {} // silently skip if calendar not configured
  }
  const messages = await getRecentMessages(conversationId, HISTORY_LIMIT);

  const claudeMessages = messages
    .filter(m => m.role !== 'system')
    .reduce<Array<{ role: 'user' | 'assistant'; content: string }>>((acc, msg) => {
      const role = msg.role === 'user' ? 'user' as const : 'assistant' as const;
      const last = acc[acc.length - 1];
      if (last && last.role === role) {
        last.content += '\n' + msg.content;
      } else {
        acc.push({ role, content: msg.content });
      }
      return acc;
    }, []);

  if (claudeMessages.length > 0 && claudeMessages[0]!.role !== 'user') {
    claudeMessages.shift();
  }

  if (claudeMessages.length === 0) {
    return {
      reply: '¡Hola! 👋 ¿En qué te puedo ayudar?',
      extracted_info: { name: null, email: null, company: null, company_size: null, budget: null, timeline: null, interest: null, pain_points: null },
      lead_score_delta: 0,
      needs_handoff: false,
      handoff_reason: null,
      conversation_summary: 'Conversación iniciada.',
    };
  }

  try {
    logger.info({ conversationId, messageCount: claudeMessages.length, model: MODEL }, 'Calling Claude');

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      temperature: TEMPERATURE,
      system: systemPrompt,
      messages: claudeMessages,
    });

    const textBlock = response.content.find((block) => block.type === 'text');
    const rawText = textBlock?.text ?? '';

    logger.debug({ rawResponse: rawText.substring(0, 300) }, 'Claude response');

    const parsed = parseAIResponse(rawText);
    if (!parsed.reply) parsed.reply = 'Disculpa, ¿me podrías repetir eso?';
    return parsed;
  } catch (error) {
    logger.error({ error, conversationId }, 'Claude API error');
    return {
      reply: 'Disculpa, tuve un problema técnico. ¿Me podrías escribir de nuevo en un momento?',
      extracted_info: { name: null, email: null, company: null, company_size: null, budget: null, timeline: null, interest: null, pain_points: null },
      lead_score_delta: 0,
      needs_handoff: false,
      handoff_reason: null,
      conversation_summary: null,
    };
  }
}
