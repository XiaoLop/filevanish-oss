import { sendEmail } from '../../lib/email';
import { magicLinkEmail } from '../../lib/email-templates';

type Env = {
  DB: D1Database;
  RATE_LIMITER: KVNamespace;
  RESEND_API_KEY: string;
  RESEND_FROM?: string;
};

const IP_RATE_PREFIX = 'auth_ip:';
const EMAIL_RATE_PREFIX = 'auth_email:';
const MAX_IP_PER_HOUR = 5;
const MAX_EMAIL_PER_HOUR = 3;
const HOUR_IN_SECONDS = 60 * 60;

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  const { email } = (await ctx.request.json()) as { email: string };
  if (!email || !email.includes('@')) {
    return new Response(JSON.stringify({ error: 'Valid email required' }), { status: 400, headers: { 'content-type': 'application/json' } });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const clientIp = ctx.request.headers.get('cf-connecting-ip') || 'unknown';

  const ipKey = `${IP_RATE_PREFIX}${clientIp}`;
  const ipCount = parseInt((await ctx.env.RATE_LIMITER.get(ipKey)) || '0');
  if (ipCount >= MAX_IP_PER_HOUR) {
    return new Response(JSON.stringify({ error: 'Too many attempts. Please try again later.' }), { status: 429, headers: { 'content-type': 'application/json' } });
  }

  const emailKey = `${EMAIL_RATE_PREFIX}${normalizedEmail}`;
  const emailCount = parseInt((await ctx.env.RATE_LIMITER.get(emailKey)) || '0');
  if (emailCount >= MAX_EMAIL_PER_HOUR) {
    return new Response(JSON.stringify({ message: 'If an account exists, a sign-in link has been sent.' }), { headers: { 'content-type': 'application/json' } });
  }

  const existing = await ctx.env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(normalizedEmail).first();

  if (!existing) {
    const userId = crypto.randomUUID();
    await ctx.env.DB.prepare('INSERT INTO users (id, email, created_at) VALUES (?, ?, ?)').bind(userId, normalizedEmail, Date.now()).run();
  }

  const user = await ctx.env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(normalizedEmail).first();
  if (!user) {
    return new Response(JSON.stringify({ error: 'User not found' }), { status: 500, headers: { 'content-type': 'application/json' } });
  }

  const token = crypto.randomUUID();
  await ctx.env.RATE_LIMITER.put(`magic:${token}`, JSON.stringify({ userId: user.id, email: normalizedEmail }), { expirationTtl: 600 });

  await ctx.env.RATE_LIMITER.put(ipKey, (ipCount + 1).toString(), { expirationTtl: HOUR_IN_SECONDS });
  await ctx.env.RATE_LIMITER.put(emailKey, (emailCount + 1).toString(), { expirationTtl: HOUR_IN_SECONDS });

  const origin = new URL(ctx.request.url).origin;
  const magicUrl = `${origin}/api/auth/verify?token=${token}`;
  const { subject, html } = magicLinkEmail(magicUrl);

  if (!ctx.env.RESEND_API_KEY) {
    return new Response(JSON.stringify({ error: 'Email service not configured.' }), { status: 503, headers: { 'content-type': 'application/json' } });
  }

  const result = await sendEmail(ctx.env, { to: normalizedEmail, subject, html });
  if (!result.ok) {
    return new Response(JSON.stringify({ error: result.error || 'Failed to send email. Please try again.' }), { status: 500, headers: { 'content-type': 'application/json' } });
  }

  return new Response(JSON.stringify({ ok: true, message: 'Check your email for a sign-in link.' }), { headers: { 'content-type': 'application/json' } });
};
