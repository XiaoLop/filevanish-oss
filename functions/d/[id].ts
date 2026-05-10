import { sendEmail } from '../lib/email';
import { burnConfirmEmail } from '../lib/email-templates';

type Env = {
  BUCKET_APAC_SG: R2Bucket;
  DB: D1Database;
  RATE_LIMITER: KVNamespace;
  RESEND_API_KEY?: string;
  RESEND_FROM?: string;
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

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  const { env, params, request } = ctx;
  const id = params.id as string;
  const clientIp = request.headers.get('cf-connecting-ip') || 'unknown';

  try {
    // 1. Rate Limit Check
    if (await isRateLimited(env, id, clientIp)) {
      return json({ ok: false, error: 'Too many attempts. Please try again later.' }, 429);
    }

    let file = await env.DB.prepare(
      'SELECT id, r2_key, r2_bucket, filename, content_type, encryption_mode, password_hash, burn_after_reading, downloads, max_downloads, expires_at, user_id FROM files WHERE id = ?'
    ).bind(id).first();

    if (!file) {
      file = await env.DB.prepare(
        'SELECT id, r2_key, r2_bucket, filename, content_type, encryption_mode, password_hash, burn_after_reading, downloads, max_downloads, expires_at, user_id FROM files WHERE slug = ?'
      ).bind(id).first();
    }

    if (!file) return json({ ok: false, error: 'File not found' }, 404);

    const rowData = file as any;
    const fileId = rowData.id;

    // 2. Validate Password if provided
    const url = new URL(request.url);
    const providedPwHash = url.searchParams.get('ph');
    
    if (rowData.encryption_mode !== 'quick' && rowData.password_hash) {
      if (providedPwHash !== rowData.password_hash) {
        await recordAttempt(env, fileId, clientIp);
        return json({ ok: false, error: 'Invalid password' }, 401);
      }
    }

    // Check expiration and trigger cleanup if needed
    if (rowData.expires_at && rowData.expires_at < Date.now()) {
      ctx.waitUntil((async () => {
        try { await env.BUCKET_APAC_SG.delete(rowData.r2_key); } catch {}
        try { await env.DB.prepare('DELETE FROM downloads WHERE file_id = ?').bind(fileId).run(); } catch {}
        try { await env.DB.prepare('DELETE FROM request_uploads WHERE file_id = ?').bind(fileId).run(); } catch {}
        await env.DB.prepare('DELETE FROM files WHERE id = ?').bind(fileId).run();
      })());
      return json({ ok: false, error: 'File expired' }, 410);
    }

    if (rowData.max_downloads && rowData.downloads >= rowData.max_downloads) {
      return json({ ok: false, error: 'Download limit reached' }, 410);
    }

    const bucket = env.BUCKET_APAC_SG;

    const object = await bucket.get(rowData.r2_key);
    if (!object) return json({ ok: false, error: 'Storage error' }, 404);

    // PERFORM DB UPDATES AND CLEANUP IN BACKGROUND AFTER RESPONSE STARTS
    // This prevents the 'burn' from breaking the stream
    ctx.waitUntil((async () => {
      await env.DB.batch([
        env.DB.prepare('UPDATE files SET downloads = downloads + 1 WHERE id = ?').bind(fileId),
        env.DB.prepare('INSERT INTO downloads (id, file_id, downloaded_at) VALUES (?, ?, ?)').bind(crypto.randomUUID(), fileId, Date.now())
      ]);

      if (rowData.burn_after_reading === 1) {
        let ownerEmail: string | null = null;
        if (rowData.user_id && env.RESEND_API_KEY) {
          try {
            const owner = await env.DB.prepare('SELECT email FROM users WHERE id = ?').bind(rowData.user_id).first<{ email: string }>();
            ownerEmail = owner?.email || null;
          } catch {}
        }

        try { await bucket.delete(rowData.r2_key); } catch {}
        try { await env.DB.prepare('DELETE FROM downloads WHERE file_id = ?').bind(fileId).run(); } catch {}
        try { await env.DB.prepare('DELETE FROM request_uploads WHERE file_id = ?').bind(fileId).run(); } catch {}
        await env.DB.prepare('DELETE FROM files WHERE id = ?').bind(fileId).run();

        if (ownerEmail) {
          const { subject, html } = burnConfirmEmail(rowData.filename || 'your file');
          const r = await sendEmail(env, { to: ownerEmail, subject, html });
          if (!r.ok) console.error('Burn confirm email failed:', r.error);
        }
      }
    })());

    return new Response(object.body, {
      headers: {
        'content-type': rowData.content_type || 'application/octet-stream',
        'content-disposition': `attachment; filename="${rowData.filename}"`,
        'content-length': object.size.toString(),
        'cache-control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Download error:', error);
    return json({ ok: false, error: 'Download failed' }, 500);
  }
};

export const onRequestGet: PagesFunction<Env> = async () => {
  return new Response('Method Not Allowed. Use POST.', { status: 405 });
};
