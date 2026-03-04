import { createHmac, timingSafeEqual } from 'node:crypto';
import { Hono } from 'hono';
import { config } from '../config.js';
import { logger } from '../logger.js';

export const authHookRoutes = new Hono();

/** Verifica firma Standard Webhooks enviada por Supabase */
function verifySignature(body: string, webhookId: string, webhookTimestamp: string, webhookSignature: string, secret: string): boolean {
  try {
    const secretBytes = Buffer.from(secret, 'base64');
    const payload = `${webhookId}.${webhookTimestamp}.${body}`;
    const computed = createHmac('sha256', secretBytes).update(payload).digest('base64');
    return webhookSignature.split(' ').some(sig => {
      const b64 = sig.split(',')[1];
      if (!b64) return false;
      return timingSafeEqual(Buffer.from(b64, 'base64'), Buffer.from(computed, 'base64'));
    });
  } catch {
    return false;
  }
}

/**
 * POST /auth/hooks/send-email
 * Supabase Auth Hook — intercepta el envío de correos de auth (signup, recovery, etc.)
 * y los manda via Resend con template propio.
 *
 * Configurar en: Supabase Dashboard → Auth → Hooks → send_email
 * URL: https://<server>/auth/hooks/send-email
 * Secret (Supabase): v1,whsec_<SUPABASE_HOOK_SECRET en base64>
 * Env var Railway: SUPABASE_HOOK_SECRET=<el valor base64>
 */
authHookRoutes.post('/send-email', async (c) => {
  const webhookId = c.req.header('webhook-id') ?? '';
  const webhookTimestamp = c.req.header('webhook-timestamp') ?? '';
  const webhookSignature = c.req.header('webhook-signature') ?? '';
  const rawBody = await c.req.text();

  if (!config.SUPABASE_HOOK_SECRET || !verifySignature(rawBody, webhookId, webhookTimestamp, webhookSignature, config.SUPABASE_HOOK_SECRET)) {
    logger.warn('Auth hook: unauthorized request');
    return c.json({ error: 'No autorizado' }, 401);
  }

  if (!config.RESEND_API_KEY) {
    logger.warn('Auth hook: RESEND_API_KEY not set, skipping');
    return c.json({ error: 'Email service not configured' }, 500);
  }

  const body = JSON.parse(rawBody);
  const { user, email_data } = body as {
    user: { email: string; user_metadata?: { full_name?: string } };
    email_data: {
      token_hash: string;
      redirect_to: string;
      email_action_type: 'signup' | 'recovery' | 'magic_link' | 'email_change_current' | 'email_change_new';
    };
  };

  const { email_action_type, token_hash, redirect_to } = email_data;
  const toEmail = user.email;
  const fullName = user.user_metadata?.full_name || toEmail.split('@')[0];
  const dashboardUrl = config.DASHBOARD_URL;

  let subject: string;
  let html: string;

  if (email_action_type === 'signup') {
    // Extraer el param `next` del redirect_to (ej: /auth/invite?token=xyz para invites)
    let next: string | null = null;
    try { next = new URL(redirect_to).searchParams.get('next'); } catch { /* ignore */ }
    const confirmUrl = `${dashboardUrl}/auth/confirm?token_hash=${token_hash}&type=signup${next ? `&next=${encodeURIComponent(next)}` : ''}`;

    subject = 'Confirma tu cuenta en Loomi';
    html = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:480px;margin:0 auto;padding:32px 20px;background:#0C0C0C;color:#FAFAFA">
        <div style="text-align:center;margin-bottom:24px">
          <div style="display:inline-flex;align-items:center;gap:6px;margin-bottom:8px">
            <div style="width:10px;height:10px;border-radius:50%;background:#FF5F56;display:inline-block"></div>
            <div style="width:10px;height:10px;border-radius:50%;background:#FFBD2E;display:inline-block"></div>
            <div style="width:10px;height:10px;border-radius:50%;background:#27C93F;display:inline-block"></div>
          </div>
          <div style="font-family:monospace;font-size:20px;font-weight:600;color:#FAFAFA">loomi_</div>
        </div>

        <div style="background:#161616;border:1px solid #2A2A2A;border-radius:12px;padding:32px">
          <h2 style="margin:0 0 8px;font-size:18px;color:#FAFAFA">Hola, ${fullName}</h2>
          <p style="margin:0 0 24px;color:#8A8A8A;font-size:14px;line-height:1.6">
            Gracias por registrarte en Loomi. Confirma tu correo para activar tu cuenta.
          </p>

          <div style="text-align:center;margin-bottom:24px">
            <a href="${confirmUrl}"
               style="display:inline-block;background:#34d399;color:#0C0C0C;text-decoration:none;padding:12px 32px;border-radius:8px;font-weight:600;font-size:14px">
              Confirmar cuenta
            </a>
          </div>

          <p style="margin:0;color:#8A8A8A;font-size:12px;text-align:center">
            Si no creaste esta cuenta, puedes ignorar este correo.<br/>
            El enlace expira en 24 horas.
          </p>
        </div>

        <p style="text-align:center;color:#8A8A8A;font-size:11px;margin-top:24px">
          © ${new Date().getFullYear()} loomi by anthana · made with ♥ in méxico
        </p>
      </div>
    `;
  } else if (email_action_type === 'recovery') {
    const resetUrl = `${dashboardUrl}/auth/confirm?token_hash=${token_hash}&type=recovery`;

    subject = 'Restablece tu contraseña en Loomi';
    html = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:480px;margin:0 auto;padding:32px 20px;background:#0C0C0C;color:#FAFAFA">
        <div style="text-align:center;margin-bottom:24px">
          <div style="display:inline-flex;align-items:center;gap:6px;margin-bottom:8px">
            <div style="width:10px;height:10px;border-radius:50%;background:#FF5F56;display:inline-block"></div>
            <div style="width:10px;height:10px;border-radius:50%;background:#FFBD2E;display:inline-block"></div>
            <div style="width:10px;height:10px;border-radius:50%;background:#27C93F;display:inline-block"></div>
          </div>
          <div style="font-family:monospace;font-size:20px;font-weight:600;color:#FAFAFA">loomi_</div>
        </div>

        <div style="background:#161616;border:1px solid #2A2A2A;border-radius:12px;padding:32px">
          <h2 style="margin:0 0 8px;font-size:18px;color:#FAFAFA">Restablecer contraseña</h2>
          <p style="margin:0 0 24px;color:#8A8A8A;font-size:14px;line-height:1.6">
            Recibimos una solicitud para restablecer la contraseña de <strong style="color:#FAFAFA">${toEmail}</strong>.
          </p>

          <div style="text-align:center;margin-bottom:24px">
            <a href="${resetUrl}"
               style="display:inline-block;background:#34d399;color:#0C0C0C;text-decoration:none;padding:12px 32px;border-radius:8px;font-weight:600;font-size:14px">
              Restablecer contraseña
            </a>
          </div>

          <p style="margin:0;color:#8A8A8A;font-size:12px;text-align:center">
            Si no solicitaste esto, puedes ignorar este correo.<br/>
            El enlace expira en 1 hora.
          </p>
        </div>

        <p style="text-align:center;color:#8A8A8A;font-size:11px;margin-top:24px">
          © ${new Date().getFullYear()} loomi by anthana · made with ♥ in méxico
        </p>
      </div>
    `;
  } else {
    // Tipo no manejado — dejar que Supabase lo maneje (no retornar error)
    logger.info({ email_action_type }, 'Auth hook: unhandled email type, skipping');
    return c.json({ success: true });
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Loomi <loomi@anthana.agency>',
        to: [toEmail],
        subject,
        html,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      logger.error({ err, toEmail, email_action_type }, 'Auth hook: Resend error');
      return c.json({ error: 'Error sending email' }, 500);
    }

    logger.info({ toEmail, email_action_type }, 'Auth hook: email sent via Resend');
    return c.json({ success: true });
  } catch (err) {
    logger.error({ err, toEmail }, 'Auth hook: fetch error');
    return c.json({ error: 'Error sending email' }, 500);
  }
});
