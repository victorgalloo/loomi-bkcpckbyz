import OpenAI from 'openai';
import { config } from '../config.js';

export const ai = new OpenAI({
  baseURL: config.AI_BASE_URL,
  apiKey: config.AI_API_KEY,
  defaultQuery: { 'api-version': '2024-05-01-preview' },
  defaultHeaders: { 'api-key': config.AI_API_KEY },
});

export const AI_MODEL = config.AI_MODEL;

/**
 * Simple chat completion helper.
 * Converts a system prompt + messages array to an OpenAI-format call.
 */
export async function chatCompletion(opts: {
  system: string;
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  maxTokens?: number;
  temperature?: number;
}): Promise<string> {
  const response = await ai.chat.completions.create({
    model: AI_MODEL,
    max_tokens: opts.maxTokens ?? 1024,
    temperature: opts.temperature ?? 0.7,
    messages: [
      { role: 'system', content: opts.system },
      ...opts.messages,
    ],
  });

  return response.choices[0]?.message?.content ?? '';
}
