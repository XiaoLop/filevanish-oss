type Env = {
  BUCKET_APAC_SG: R2Bucket;
  DB: D1Database;
  RATE_LIMITER: KVNamespace;
};

import { authenticate } from '../../../lib/auth';

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

export const onRequestDelete: PagesFunction<Env> = async (ctx) => {
  const { env, params, request } = ctx;
  const id = params.id as string;

  try {
    const auth = await authenticate(request, env);
    if (!auth) {
      return json({ ok: false, error: 'Sign in to revoke files' }, 401);
    }

    const file = await env.DB.prepare(
      'SELECT id, r2_key, user_id FROM files WHERE id = ? AND user_id = ?'
    ).bind(id, auth.userId).first();

    if (!file) {
      const requestRow = await env.DB.prepare(
        'SELECT id, user_id FROM file_requests WHERE id = ? AND user_id = ?'
      ).bind(id, auth.userId).first();

      if (!requestRow) {
        return json({ ok: false, error: 'File not found or not yours' }, 404);
      }

      await env.DB.prepare('DELETE FROM file_requests WHERE id = ?').bind(id).run();
      await env.DB.prepare('DELETE FROM request_uploads WHERE request_id = ?').bind(id).run();

      return json({ ok: true, message: 'Request revoked' });
    }

    const rowData = file as any;

    try { await env.BUCKET_APAC_SG.delete(rowData.r2_key); } catch {}
    try { await env.DB.prepare('DELETE FROM downloads WHERE file_id = ?').bind(rowData.id).run(); } catch {}
    try { await env.DB.prepare('DELETE FROM request_uploads WHERE file_id = ?').bind(rowData.id).run(); } catch {}
    await env.DB.prepare('DELETE FROM files WHERE id = ?').bind(rowData.id).run();

    return json({ ok: true, message: 'File revoked' });
  } catch (error) {
    console.error('Vault delete error:', error);
    return json({ ok: false, error: 'Failed to revoke file' }, 500);
  }
};
