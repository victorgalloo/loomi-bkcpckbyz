import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  NODE_ENV: z.enum(['development', 'production']).default('development'),

  // Supabase
  SUPABASE_URL: z.string().min(1),
  SUPABASE_SERVICE_KEY: z.string().min(1),

  // Anthropic — works with direct API, Databricks, or Azure AI Foundry
  // Direct: no BASE_URL, key = sk-ant-...
  // Databricks: BASE_URL = https://adb-xxx.azuredatabricks.net/serving-endpoints/anthropic
  // Azure Foundry: BASE_URL = https://xxx.services.ai.azure.com/anthropic/
  ANTHROPIC_BASE_URL: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().min(1),
  ANTHROPIC_MODEL: z.string().default('claude-opus-4-6'),

  // Baileys
  BAILEYS_AUTH_DIR: z.string().default('./auth_sessions'),

  // Dashboard URL (for CORS)
  DASHBOARD_URL: z.string().default('http://localhost:3000'),

  // Resend (email notifications)
  RESEND_API_KEY: z.string().default(''),

  // Supabase Auth Hook secret (for send_email hook verification)
  SUPABASE_HOOK_SECRET: z.string().default(''),
});

export const config = envSchema.parse(process.env);
