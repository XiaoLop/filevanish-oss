import { sendEmail } from '../../lib/email';
import { welcomeEmail } from '../../lib/email-templates';

type Env = {
  DB: D1Database;
  RATE_LIMITER: KVNamespace;
  RESEND_API_KEY?: string;
  RESEND_FROM?: string;
};

export const onRequestGet: PagesFunction<Env> = async (ctx) => {
  const url = new URL(ctx.request.url);
  const token = url.searchParams.get('token');

  if (!token) {
    return Response.redirect(new URL('/app?error=invalid', ctx.request.url).href, 302);
  }

  const stored = await ctx.env.RATE_LIMITER.get(`magic:${token}`);
  if (!stored) {
    return Response.redirect(new URL('/app?error=expired', ctx.request.url).href, 302);
  }

  const { userId, email } = JSON.parse(stored);

  await ctx.env.RATE_LIMITER.delete(`magic:${token}`);

  const priorSessions = await ctx.env.DB.prepare('SELECT id FROM sessions WHERE user_id = ? LIMIT 1').bind(userId).first();
  const isFirstSession = !priorSessions;

  const sessionId = crypto.randomUUID();
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
  await ctx.env.DB.prepare('INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)').bind(sessionId, userId, Date.now(), expiresAt).run();

  if (isFirstSession && ctx.env.RESEND_API_KEY && email) {
    const appUrl = `${url.origin}/app`;
    const { subject, html } = welcomeEmail(appUrl);
    ctx.waitUntil(sendEmail(ctx.env, { to: email, subject, html }).then((r) => {
      if (!r.ok) console.error('Welcome email failed:', r.error);
    }));
  }

  const headers = new Headers();
  headers.append('Set-Cookie', `session=${sessionId}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`);
  headers.append('Location', '/app');

  return new Response(null, { status: 302, headers });
};
