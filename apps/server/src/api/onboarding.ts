import { Hono } from 'hono';
import { getOrCreateDefaultOrg, getAgentConfig, upsertAgentConfig } from '../db/queries.js';
import { logger } from '../logger.js';
import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.js';

const anthropic = new Anthropic({
  apiKey: config.ANTHROPIC_API_KEY,
  baseURL: config.ANTHROPIC_BASE_URL,
  defaultHeaders: {
    'Authorization': `Bearer ${config.ANTHROPIC_API_KEY}`,
    'x-databricks-disable-beta-headers': 'true',
  },
});

export const onboardingRoutes = new Hono();

// Scrape a website and extract business info + products
onboardingRoutes.post('/scrape-website', async (c) => {
  const { url } = await c.req.json();
  if (!url) return c.json({ error: 'URL requerida' }, 400);

  try {
    // Fetch the website content
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Loomi/1.0; +https://loomi.ai)' },
      signal: AbortSignal.timeout(15000),
    });
    
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const html = await response.text();

    // Strip HTML tags, scripts, styles — get clean text
    const cleanText = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '')
      .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&[a-z]+;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 8000); // Limit context

    // Use Claude to extract structured business info
    const extraction = await anthropic.messages.create({
      model: config.ANTHROPIC_MODEL,
      max_tokens: 2048,
      temperature: 0,
      system: `Eres un asistente que extrae información de negocio de sitios web. 
Analiza el contenido del sitio web y extrae la información en formato JSON.
Responde SOLO con JSON válido, sin markdown ni texto extra.`,
      messages: [{
        role: 'user',
        content: `Analiza este contenido de sitio web y extrae la información del negocio:

${cleanText}

Responde con este formato JSON exacto:
{
  "business_name": "nombre del negocio",
  "business_description": "descripción breve (1-2 oraciones)",
  "industry": "industria/sector",
  "target_audience": "público objetivo",
  "products_services": [
    {
      "name": "nombre del producto/servicio",
      "description": "descripción breve",
      "price": "precio si está disponible o ''",
      "features": ["feature1", "feature2"]
    }
  ],
  "faqs": [
    {
      "question": "pregunta frecuente",
      "answer": "respuesta"
    }
  ]
}

Si no encuentras algún campo, déjalo vacío o con array vacío. Extrae TODOS los productos/servicios que encuentres.`
      }],
    });

    const textBlock = extraction.content.find((b) => b.type === 'text');
    const rawText = textBlock?.text ?? '{}';
    
    // Parse JSON (handle code blocks)
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      const match = rawText.match(/```(?:json)?\s*([\s\S]*?)```/) || rawText.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(match?.[1] || match?.[0] || '{}');
    }

    return c.json({
      success: true,
      data: parsed,
    });
  } catch (error: any) {
    logger.error({ error, url }, 'Website scrape failed');
    return c.json({ error: `No pude acceder al sitio: ${error.message}` }, 400);
  }
});

// Smart config chat — natural language to configure the bot
onboardingRoutes.post('/config-chat', async (c) => {
  const { message, current_config } = await c.req.json();
  if (!message) return c.json({ error: 'Mensaje requerido' }, 400);

  const org = await getOrCreateDefaultOrg();
  const existingConfig = await getAgentConfig(org.id);

  const response = await anthropic.messages.create({
    model: config.ANTHROPIC_MODEL,
    max_tokens: 2048,
    temperature: 0.5,
    system: `Eres un asistente de configuración para Loomi, una plataforma de agentes de ventas por WhatsApp.

Tu trabajo es ayudar al usuario a configurar su agente de ventas a través de conversación natural.

La configuración actual del agente es:
${JSON.stringify(current_config || existingConfig, null, 2)}

Cuando el usuario te pida cambios, responde con:
1. Un mensaje confirmando lo que vas a cambiar
2. Un objeto JSON con los campos a actualizar

Responde SOLO con JSON válido:
{
  "reply": "Tu mensaje al usuario confirmando los cambios",
  "updates": {
    "campo": "nuevo_valor"
  },
  "needs_update": true/false
}

Campos que puedes actualizar:
- business_name (string)
- business_description (string) 
- industry (string)
- target_audience (string)
- tone ("casual" | "professional" | "custom")
- custom_personality (string — instrucciones de personalidad personalizadas)
- sales_mode ("schedule_demo" | "direct_close" | "lead_capture" | "flexible")
- qualification_questions (number 1-5)
- language (string, default "es-MX")
- after_hours_message (string)
- products_services (array of {name, description, price, features[]})
- faqs (array of {question, answer})

Si el usuario solo hace una pregunta, responde sin updates (needs_update: false).
Sé amigable y guía al usuario para configurar todo lo necesario.`,
    messages: [{
      role: 'user',
      content: message,
    }],
  });

  const textBlock = response.content.find((b) => b.type === 'text');
  const rawText = textBlock?.text ?? '{}';
  
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    const match = rawText.match(/```(?:json)?\s*([\s\S]*?)```/) || rawText.match(/\{[\s\S]*\}/);
    try {
      parsed = JSON.parse(match?.[1] || match?.[0] || '{}');
    } catch {
      parsed = { reply: rawText, updates: {}, needs_update: false };
    }
  }

  // Apply updates if any
  if (parsed.needs_update && parsed.updates && Object.keys(parsed.updates).length > 0) {
    await upsertAgentConfig(org.id, parsed.updates);
    logger.info({ updates: Object.keys(parsed.updates) }, 'Config updated via chat');
  }

  const updatedConfig = await getAgentConfig(org.id);

  return c.json({
    reply: parsed.reply || 'Configuración actualizada',
    updates_applied: parsed.needs_update ? parsed.updates : null,
    current_config: updatedConfig,
  });
});

// Save onboarding config (bulk update)
onboardingRoutes.post('/save', async (c) => {
  const body = await c.req.json();
  const org = await getOrCreateDefaultOrg();
  const updated = await upsertAgentConfig(org.id, body);
  return c.json({ success: true, config: updated });
});

// Get current config  
onboardingRoutes.get('/config', async (c) => {
  const org = await getOrCreateDefaultOrg();
  const agentConfig = await getAgentConfig(org.id);
  return c.json({ config: agentConfig });
});
