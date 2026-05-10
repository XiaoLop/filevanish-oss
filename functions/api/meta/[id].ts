type Env = {
  BUCKET_APAC_SG: R2Bucket;
  DB: D1Database;
  RATE_LIMITER: KVNamespace;
};

const RATE_LIMIT_PREFIX = 'rate_limit:';
const MAX_ATTEMPTS = 5;
const BLOCK_DURATION = 30 * 60; // 30 minutes in seconds

async function isRateLimited(env: Env, fileId: string, ip: string): Promise<boolean> {
  const key = `${RATE_LIMIT_PREFIX}${fileId}:${ip}`;
  const attempts = await env.RATE_LIMITER.get(key);
  return !!attempts && parseInt(attempts) >= MAX_ATTEMPTS;
}

async function recordAttempt(env: Env, fileId: string, ip: string) {
  const key = `${RATE_LIMIT_PREFIX}${fileId}:${ip}`;
  const attempts = await env.RATE_LIMITER.get(key);
  const current = attempts ? parseInt(attempts) : 0;
  await env.RATE_LIMITER.put(key, (current + 1).toString(), { expirationTtl: BLOCK_DURATION });
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

export const onRequestGet: PagesFunction<Env> = async (ctx) => {
  const { env, params, request } = ctx;
  const id = params.id as string;
  const clientIp = request.headers.get('cf-connecting-ip') || 'unknown';

  try {
    // 1. Rate Limit Check
    if (await isRateLimited(env, id, clientIp)) {
      return json({ ok: false, error: 'Too many attempts. Please try again later.' }, 429);
    }

    // Try to find by slug first, then by id
    let file = await env.DB.prepare(
      'SELECT id, r2_key, r2_bucket, filename, content_type, size_bytes, encryption_mode, password_hash, iv, salt, key_iv, encrypted_key, encrypted_blob_hash, downloads, max_downloads, expires_at, burn_after_reading, retrieval_step FROM files WHERE slug = ?'
    ).bind(id).first();

    if (!file) {
      file = await env.DB.prepare(
        'SELECT id, r2_key, r2_bucket, filename, content_type, size_bytes, encryption_mode, password_hash, iv, salt, key_iv, encrypted_key, encrypted_blob_hash, downloads, max_downloads, expires_at, burn_after_reading, retrieval_step FROM files WHERE id = ?'
      ).bind(id).first();
    }

    if (!file) {
      return json({ ok: false, error: 'File not found' }, 404);
    }

    const rowData = file as any;

    // 2. Validate Password if provided
    const url = new URL(request.url);
    const providedPwHash = url.searchParams.get('ph');
    
    if (rowData.encryption_mode !== 'quick' && rowData.password_hash) {
      if (providedPwHash !== rowData.password_hash) {
        if (providedPwHash) { // Only record if they actually tried a password
          await recordAttempt(env, rowData.id, clientIp);
        }
        // Don't return metadata yet if password is required and missing/wrong
        return json({
          ok: true,
          file: {
            id: rowData.id,
            filename: rowData.filename,
            size_bytes: rowData.size_bytes,
            encryption_mode: rowData.encryption_mode,
            requires_password: true,
            expires_at: rowData.expires_at,
          }
        });
      }
    }

    // Check expiration and trigger cleanup if needed
    if (rowData.expires_at && rowData.expires_at < Date.now()) {
      ctx.waitUntil((async () => {
        try { await env.BUCKET_APAC_SG.delete(rowData.r2_key); } catch {}
        try { await env.DB.prepare('DELETE FROM downloads WHERE file_id = ?').bind(rowData.id).run(); } catch {}
        try { await env.DB.prepare('DELETE FROM request_uploads WHERE file_id = ?').bind(rowData.id).run(); } catch {}
        await env.DB.prepare('DELETE FROM files WHERE id = ?').bind(rowData.id).run();
      })());
      return json({ ok: false, error: 'File expired' }, 410);
    }
    
    if (rowData.max_downloads && rowData.downloads >= rowData.max_downloads) {
      return json({ ok: false, error: 'Download limit reached' }, 410);
    }

    return json({
      ok: true,
      file: {
        id: rowData.id,
        filename: rowData.filename,
        content_type: rowData.content_type,
        size_bytes: rowData.size_bytes,
        encryption_mode: rowData.encryption_mode,
        iv: rowData.iv,
        salt: rowData.salt,
        key_iv: rowData.key_iv,
        encrypted_key: rowData.encrypted_key,
        sha256_hash: rowData.encrypted_blob_hash,
        downloads: rowData.downloads,
        expires_at: rowData.expires_at,
        burn_after_reading: rowData.burn_after_reading,
        retrieval_step: rowData.retrieval_step,
      },
    });
  } catch (error) {
    console.error('Meta error:', error);
    return json({ ok: false, error: 'Failed to get metadata' }, 500);
  }
};

export const onRequestDelete: PagesFunction<Env> = async (ctx) => {
  const { env, params, request } = ctx;
  const id = params.id as string;

  try {
    const url = new URL(request.url);
    const deleteToken = url.searchParams.get('token');

    if (!deleteToken) {
      return json({ ok: false, error: 'Management token required' }, 401);
    }

    // Hash the provided token
    const deleteTokenHashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(deleteToken));
    const deleteTokenHash = btoa(String.fromCharCode(...new Uint8Array(deleteTokenHashBuffer)));

    // 1. Check if it's a file
    const file = await env.DB.prepare(
      'SELECT id, r2_key, delete_token_hash FROM files WHERE id = ? OR slug = ?'
    ).bind(id, id).first();

    if (file) {
      const rowData = file as any;
      if (rowData.delete_token_hash && rowData.delete_token_hash !== deleteTokenHash) {
        return json({ ok: false, error: 'Invalid management token' }, 403);
      }

      // Delete from R2 (tolerate missing objects)
      try { await env.BUCKET_APAC_SG.delete(rowData.r2_key); } catch {}
      
      // Delete child rows first (foreign key constraints)
      try { await env.DB.prepare('DELETE FROM downloads WHERE file_id = ?').bind(rowData.id).run(); } catch {}
      try { await env.DB.prepare('DELETE FROM request_uploads WHERE file_id = ?').bind(rowData.id).run(); } catch {}

      // Delete from D1
      await env.DB.prepare('DELETE FROM files WHERE id = ?').bind(rowData.id).run();

      return json({ ok: true, message: 'File successfully purged' });
    }

    // 2. Check if it's a request channel
    const requestRow = await env.DB.prepare(
      'SELECT id, delete_token_hash FROM file_requests WHERE id = ? OR slug = ?'
    ).bind(id, id).first();

    if (requestRow) {
      const rowData = requestRow as any;
      if (rowData.delete_token_hash && rowData.delete_token_hash !== deleteTokenHash) {
        return json({ ok: false, error: 'Invalid management token' }, 403);
      }

      // Delete the request itself
      await env.DB.prepare('DELETE FROM file_requests WHERE id = ?').bind(rowData.id).run();
      
      // Note: For a true "nuclear purge," we'd also delete all uploaded files in this channel.
      // For now, we revoke the link itself.
      
      return json({ ok: true, message: 'Inbound channel revoked' });
    }

    return json({ ok: false, error: 'Entity not found' }, 404);
  } catch (error) {
    console.error('Delete error:', error);
    const message = error instanceof Error ? error.message : 'Failed to revoke file';
    return json({ ok: false, error: message }, 500);
  }
};

export const onRequestPatch: PagesFunction<Env> = async (ctx) => {
  const { env, params, request } = ctx;
  const id = params.id as string;

  try {
    const body = await request.json() as { token: string, max_downloads?: number, expires_at?: number };
    const { token: deleteToken, max_downloads, expires_at } = body;

    if (!deleteToken) {
      return json({ ok: false, error: 'Management token required' }, 401);
    }

    // Hash the provided token
    const deleteTokenHashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(deleteToken));
    const deleteTokenHash = btoa(String.fromCharCode(...new Uint8Array(deleteTokenHashBuffer)));

    // Find file and verify token
    const file = await env.DB.prepare(
      'SELECT id, delete_token_hash FROM files WHERE id = ? OR slug = ?'
    ).bind(id, id).first();

    if (!file) {
      return json({ ok: false, error: 'File not found' }, 404);
    }

    const rowData = file as any;

    if (rowData.delete_token_hash !== deleteTokenHash) {
      return json({ ok: false, error: 'Invalid management token' }, 403);
    }

    // Prepare update query
    const updates: string[] = [];
    const values: any[] = [];

    if (max_downloads !== undefined) {
      updates.push('max_downloads = ?');
      values.push(max_downloads);
    }

    if (expires_at !== undefined) {
      updates.push('expires_at = ?');
      values.push(expires_at);
    }

    if (updates.length === 0) {
      return json({ ok: false, error: 'No fields to update' }, 400);
    }

    values.push(rowData.id);

    await env.DB.prepare(
      `UPDATE files SET ${updates.join(', ')} WHERE id = ?`
    ).bind(...values).run();

    return json({ ok: true, message: 'Settings updated successfully' });
  } catch (error) {
    console.error('Patch error:', error);
    return json({ ok: false, error: 'Failed to update settings' }, 500);
  }
};