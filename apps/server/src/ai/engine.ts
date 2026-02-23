import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.js';
import { buildSystemPrompt } from './prompt-builder.js';
import { parseAIResponse } from './lead-extractor.js';
import { getRecentMessages } from '../db/queries.js';
import type { AgentConfig, AIResponse, Message } from '@loomi/shared';
import { logger } from '../logger.js';

const anthropic = new Anthropic({ apiKey: config.ANTHROPIC_API_KEY });

const MODEL = 'claude-sonnet-4-20250514';
const MAX_TOKENS = 1024;
const TEMPERATURE = 0.7;
const HISTORY_LIMIT = 20;

export async function generateResponse(
  agentConfig: AgentConfig,
  conversationId: string
): Promise<AIResponse> {
  const systemPrompt = buildSystemPrompt(agentConfig);
  const messages = await getRecentMessages(conversationId, HISTORY_LIMIT);

  const claudeMessages = messagesToClaudeFormat(messages);

  if (claudeMessages.length === 0) {
    return {
      reply: '¡Hola! 👋 ¿En qué te puedo ayudar?',
      extracted_info: {
        name: null, email: null, company: null, company_size: null,
        budget: null, timeline: null, interest: null, pain_points: null,
      },
      lead_score_delta: 0,
      needs_handoff: false,
      handoff_reason: null,
      conversation_summary: 'Conversación iniciada, esperando primer mensaje del usuario.',
    };
  }

  try {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      temperature: TEMPERATURE,
      system: systemPrompt,
      messages: claudeMessages,
    });

    const textBlock = response.content.find((block) => block.type === 'text');
    const rawText = textBlock?.text ?? '';

    const parsed = parseAIResponse(rawText);

    if (!parsed.reply) {
      logger.warn({ conversationId }, 'Respuesta del AI vacía, usando fallback');
      parsed.reply = 'Disculpa, ¿me podrías repetir eso?';
    }

    return parsed;
  } catch (error) {
    logger.error({ error, conversationId }, 'Error al llamar a Claude API');

    if (error instanceof Anthropic.RateLimitError) {
      return {
        reply: 'Estamos experimentando mucha demanda en este momento. Por favor intenta de nuevo en unos segundos. 🙏',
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

    return {
      reply: 'Disculpa, tuve un problema técnico. ¿Me podrías escribir de nuevo en un momento?',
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
}

function messagesToClaudeFormat(
  messages: Message[]
): Array<{ role: 'user' | 'assistant'; content: string }> {
  const result: Array<{ role: 'user' | 'assistant'; content: string }> = [];

  for (const msg of messages) {
    const role = msg.role === 'user' ? 'user' as const : 'assistant' as const;
    if (msg.role === 'system') continue;

    // Claude requires alternating user/assistant messages.
    // If we have two consecutive messages with the same role, merge them.
    const last = result[result.length - 1];
    if (last && last.role === role) {
      last.content += '\n' + msg.content;
    } else {
      result.push({ role, content: msg.content });
    }
  }

  // Claude requires the first message to be from the user
  if (result.length > 0 && result[0]!.role !== 'user') {
    result.shift();
  }

  return result;
}
