import { getSessionUserId } from '../../lib/auth';

type Env = { DB: D1Database; RATE_LIMITER: KVNamespace };

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  const sessionId = await getSessionUserId(ctx.request);
  if (sessionId) {
    await ctx.env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(sessionId).run();
  }

  const headers = new Headers({ 'content-type': 'application/json' });
  headers.append('Set-Cookie', 'session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
  return new Response(JSON.stringify({ ok: true }), { headers });
};