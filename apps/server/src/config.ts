import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  NODE_ENV: z.enum(['development', 'production']).default('development'),

  // Supabase
  SUPABASE_URL: z.string().min(1),
  SUPABASE_SERVICE_KEY: z.string().min(1),

  // Anthropic — works with direct API or Databricks proxy
  // For direct: ANTHROPIC_BASE_URL not needed, ANTHROPIC_API_KEY = sk-ant-...
  // For Databricks: ANTHROPIC_BASE_URL = https://adb-xxx.azuredatabricks.net/serving-endpoints/anthropic
  ANTHROPIC_BASE_URL: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().min(1),
  ANTHROPIC_MODEL: z.string().default('claude-sonnet-4-20250514'),

  // Baileys
  BAILEYS_AUTH_DIR: z.string().default('./auth_sessions'),

  // Dashboard URL (for CORS)
  DASHBOARD_URL: z.string().default('http://localhost:3000'),
});

export const config = envSchema.parse(process.env);
