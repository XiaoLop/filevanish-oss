import { authenticate } from '../../lib/auth';

type Env = { DB: D1Database; RATE_LIMITER: KVNamespace };

export const onRequestGet: PagesFunction<Env> = async (ctx) => {
  const authResult = await authenticate(ctx.request, ctx.env);

  if (!authResult) {
    return new Response(JSON.stringify({ user: null }), { headers: { 'content-type': 'application/json' } });
  }

  return new Response(JSON.stringify({ user: authResult }), { headers: { 'content-type': 'application/json' } });
};