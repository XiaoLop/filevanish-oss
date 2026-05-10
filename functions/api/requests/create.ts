type Env = {
  DB: D1Database;
  RATE_LIMITER: KVNamespace;
};

import { authenticate } from '../../lib/auth';

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  const { env, request } = ctx;

  const auth = await authenticate(request, env);
  if (!auth || auth.tier !== 'pro') {
    return json({ error: 'File Requests require a Pro subscription' }, 403);
  }

  try {
    const { max_size_bytes, allowed_types, expires_at, password_hash, title, requester_name } = await request.json() as any;
    
    const id = crypto.randomUUID();
    const slug = Math.random().toString(36).substring(2, 10);

    // Generate Management/Delete Token
    const deleteToken = crypto.randomUUID();
    const deleteTokenHashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(deleteToken));
    const deleteTokenHash = btoa(String.fromCharCode(...new Uint8Array(deleteTokenHashBuffer)));

    // Save to DB
    await env.DB.prepare(`
      INSERT INTO file_requests (
        id, slug, max_size_bytes, allowed_types, expires_at, created_at, password_hash, title, requester_name, delete_token_hash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      id, slug, max_size_bytes || null, allowed_types || null, 
      expires_at || null, Date.now(), password_hash || null,
      title || null, requester_name || null,
      deleteTokenHash
    ).run();

    return json({ ok: true, id, slug, deleteToken });

  } catch (error) {
    console.error('Create request error:', error);
    return json({ ok: false, error: 'Failed to create request' }, 500);
  }
};
