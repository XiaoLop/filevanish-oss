type Env = { DB: D1Database; RATE_LIMITER: KVNamespace; GOOGLE_CLIENT_ID: string; GOOGLE_CLIENT_SECRET: string };

export const onRequestGet: PagesFunction<Env> = async (ctx) => {
  const { env, request } = ctx;
  const url = new URL(request.url);
  const origin = url.origin;

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');

  if (error === 'access_denied' || !code || !state) {
    return Response.redirect(new URL('/app?error=google_denied', origin).href, 302);
  }

  const storedState = await env.RATE_LIMITER.get(`google_state:${state}`);
  if (!storedState) {
    return Response.redirect(new URL('/app?error=google_expired', origin).href, 302);
  }
  await env.RATE_LIMITER.delete(`google_state:${state}`);

  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return Response.redirect(new URL('/app?error=google_not_configured', origin).href, 302);
  }

  const redirectUri = `${origin}/api/auth/google/callback`;
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }).toString(),
  });

  if (!tokenRes.ok) {
    console.error('Google token error:', await tokenRes.text());
    return Response.redirect(new URL('/app?error=google_auth_failed', origin).href, 302);
  }

  const tokenData = await tokenRes.json() as { access_token: string };
  const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });

  if (!userInfoRes.ok) {
    console.error('Google userinfo error:', await userInfoRes.text());
    return Response.redirect(new URL('/app?error=google_auth_failed', origin).href, 302);
  }

  const userInfo = await userInfoRes.json() as { email?: string; sub?: string; name?: string; picture?: string; email_verified?: boolean };

  if (!userInfo.email || !userInfo.email_verified) {
    return Response.redirect(new URL('/app?error=google_email_not_verified', origin).href, 302);
  }

  const email = userInfo.email.toLowerCase().trim();

  let user = await env.DB.prepare('SELECT id, email FROM users WHERE email = ?').bind(email).first();

  if (!user) {
    const userId = crypto.randomUUID();
    await env.DB.prepare('INSERT INTO users (id, email, created_at) VALUES (?, ?, ?)').bind(userId, email, Date.now()).run();
    user = await env.DB.prepare('SELECT id, email FROM users WHERE email = ?').bind(email).first();
  }

  if (!user) {
    return Response.redirect(new URL('/app?error=auth_failed', origin).href, 302);
  }

  const sessionId = crypto.randomUUID();
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
  await env.DB.prepare('INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)').bind(sessionId, user.id, Date.now(), expiresAt).run();

  const headers = new Headers();
  headers.append('Set-Cookie', `session=${sessionId}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`);
  headers.append('Location', '/app');

  return new Response(null, { status: 302, headers });
};