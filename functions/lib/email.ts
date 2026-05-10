export interface EmailEnv {
  RESEND_API_KEY?: string;
  RESEND_FROM?: string;
  RATE_LIMITER?: KVNamespace;
}

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
}

const DEFAULT_FROM = 'FileVanish <noreply@filevanish.com>';
const GLOBAL_DAILY_CAP = 500;

export async function sendEmail(
  env: EmailEnv,
  msg: EmailMessage
): Promise<{ ok: boolean; error?: string; capped?: boolean }> {
  if (!env.RESEND_API_KEY) {
    return { ok: false, error: 'Email service not configured' };
  }

  if (env.RATE_LIMITER) {
    const day = new Date().toISOString().slice(0, 10);
    const capKey = `resend_daily:${day}`;
    const current = parseInt((await env.RATE_LIMITER.get(capKey)) || '0', 10);
    if (current >= GLOBAL_DAILY_CAP) {
      console.warn(`Resend daily cap reached (${GLOBAL_DAILY_CAP}). Skipping email to ${msg.to}`);
      return { ok: false, error: 'Daily email cap reached', capped: true };
    }
    await env.RATE_LIMITER.put(capKey, String(current + 1), { expirationTtl: 60 * 60 * 26 });
  }

  const from = env.RESEND_FROM || DEFAULT_FROM;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: msg.to,
        subject: msg.subject,
        html: msg.html,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      console.error('Resend error:', res.status, body);
      return { ok: false, error: `Email service returned ${res.status}` };
    }

    return { ok: true };
  } catch (e) {
    console.error('Resend fetch error:', e);
    return { ok: false, error: 'Network error contacting email service' };
  }
}
