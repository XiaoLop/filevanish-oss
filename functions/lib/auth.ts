type Env = {
  DB: D1Database;
  RATE_LIMITER: KVNamespace;
};

export interface AuthResult {
  userId: string;
  email: string;
  tier: 'free' | 'pro';
}

export async function getSessionUserId(request: Request): Promise<string | null> {
  const cookie = request.headers.get('cookie') || '';
  const match = cookie.match(/session=([^;]+)/);
  return match ? match[1] : null;
}

export async function authenticate(request: Request, env: Env): Promise<AuthResult | null> {
  const sessionId = await getSessionUserId(request);
  if (!sessionId) return null;

  const session = await env.DB.prepare('SELECT user_id FROM sessions WHERE id = ? AND expires_at > ?')
    .bind(sessionId, Date.now())
    .first();

  if (!session) return null;

  const user = await env.DB.prepare('SELECT id, email FROM users WHERE id = ?')
    .bind(session.user_id)
    .first();

  if (!user) return null;

  // OSS edition: self-hosters get all features. No subscriptions table in OSS migrations.
  return {
    userId: user.id as string,
    email: user.email as string,
    tier: 'pro',
  };
}