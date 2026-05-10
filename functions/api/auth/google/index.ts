type Env = { DB: D1Database; RATE_LIMITER: KVNamespace; GOOGLE_CLIENT_ID: string; GOOGLE_CLIENT_SECRET: string };

export const onRequestGet: PagesFunction<Env> = async (ctx) => {
  const { env, request } = ctx;

  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    const url = new URL(request.url);
    return Response.redirect(new URL('/app?error=google_not_configured', url.origin).href, 302);
  }

  const url = new URL(request.url);
  const origin = url.origin;

  const state = crypto.randomUUID();
  await env.RATE_LIMITER.put(`google_state:${state}`, '1', { expirationTtl: 600 });

  const redirectUri = `${origin}/api/auth/google/callback`;
  const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  googleAuthUrl.searchParams.set('client_id', env.GOOGLE_CLIENT_ID);
  googleAuthUrl.searchParams.set('redirect_uri', redirectUri);
  googleAuthUrl.searchParams.set('response_type', 'code');
  googleAuthUrl.searchParams.set('scope', 'email profile');
  googleAuthUrl.searchParams.set('state', state);

  return Response.redirect(googleAuthUrl.toString(), 302);
};