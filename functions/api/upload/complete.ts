type Env = {
  BUCKET_APAC_SG: R2Bucket;
  DB: D1Database;
  RATE_LIMITER: KVNamespace;
  RESEND_API_KEY?: string;
  RESEND_FROM?: string;
};

import { authenticate } from '../../lib/auth';
import { TIERS } from '../../lib/tiers';
import { sendEmail } from '../../lib/email';
import { requestUploadEmail } from '../../lib/email-templates';

interface CompleteBody {
  uploadId: string;
  key: string;
  parts: { partNumber: number; etag: string }[];
  id: string;
  slug?: string;
  filename: string;
  content_type: string;
  encryption_mode: string;
  iv: string;
  salt?: string;
  key_iv?: string;
  encrypted_key?: string;
  password_hash?: string;
  encrypted_blob_hash: string;
  size_bytes: number;
  expires_at?: number;
  max_downloads?: number;
  burn_after_reading: boolean;
  retrieval_step: boolean;
  request_id?: string;
}

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  const { env, request } = ctx;
  try {
    const body = await request.json() as CompleteBody;
    const { 
      uploadId, key, parts, id, slug, filename, 
      content_type, encryption_mode, iv, salt, key_iv, 
      encrypted_key, password_hash, encrypted_blob_hash,
      size_bytes, expires_at, max_downloads, burn_after_reading,
      retrieval_step, request_id
    } = body;

    if (!uploadId || !key || !parts || !id) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing required parameters' }), {
        status: 400,
        headers: { 'content-type': 'application/json' },
      });
    }

    const auth = await authenticate(request, env);
    const tier: 'free' | 'pro' = auth ? auth.tier : 'free';
    const tierConfig = TIERS[tier];

    if (size_bytes > tierConfig.maxSizeBytes) {
      return new Response(JSON.stringify({ ok: false, error: `File exceeds ${tierConfig.maxSizeDisplay} limit for your plan` }), {
        status: 413,
        headers: { 'content-type': 'application/json' },
      });
    }

    if (max_downloads !== undefined) {
      if (max_downloads === 0 && tierConfig.maxDownloadsPerLink !== Infinity) {
        return new Response(JSON.stringify({ ok: false, error: 'Unlimited views requires a Pro plan' }), {
          status: 403,
          headers: { 'content-type': 'application/json' },
        });
      }
      if (max_downloads !== 0 && max_downloads > tierConfig.maxDownloadsPerLink) {
        return new Response(JSON.stringify({ ok: false, error: `Max views exceeds your plan limit (${tierConfig.maxDownloadsPerLink})` }), {
          status: 403,
          headers: { 'content-type': 'application/json' },
        });
      }
    }

    if (expires_at !== undefined && expires_at !== 0) {
      const maxExpiryMs = tierConfig.maxExpiryDays * 24 * 60 * 60 * 1000;
      if (expires_at - Date.now() > maxExpiryMs) {
        return new Response(JSON.stringify({ ok: false, error: `Expiry exceeds your plan limit (${tierConfig.maxExpiryDays} days)` }), {
          status: 403,
          headers: { 'content-type': 'application/json' },
        });
      }
    }

    if (!(tierConfig.encryptionModes as readonly string[]).includes(encryption_mode)) {
      return new Response(JSON.stringify({ ok: false, error: `${encryption_mode} encryption requires a Pro plan` }), {
        status: 403,
        headers: { 'content-type': 'application/json' },
      });
    }

    if (burn_after_reading && !tierConfig.burnAfterReading) {
      return new Response(JSON.stringify({ ok: false, error: 'Burn After Reading requires a Pro plan' }), {
        status: 403,
        headers: { 'content-type': 'application/json' },
      });
    }

    const bucket = env.BUCKET_APAC_SG;
    const upload = bucket.resumeMultipartUpload(key, uploadId);
    
    await upload.complete(parts);

    // Generate Management/Delete Token
    const deleteToken = crypto.randomUUID();
    const deleteTokenHashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(deleteToken));
    const deleteTokenHash = btoa(String.fromCharCode(...new Uint8Array(deleteTokenHashBuffer)));

    // Save Metadata to D1
    await env.DB.prepare(`
      INSERT INTO files (
        id, slug, r2_key, r2_bucket, filename, content_type, size_bytes,
        encryption_mode, password_hash, encrypted_key, iv, salt, key_iv,
        encrypted_blob_hash, created_at, expires_at, max_downloads, burn_after_reading,
        retrieval_step, delete_token_hash, user_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      id, slug || null, key, 'apac-singapore', filename, content_type, size_bytes,
      encryption_mode, password_hash || null, encrypted_key || null,
      iv, salt || null, key_iv || null, encrypted_blob_hash,
      Date.now(), expires_at || null, max_downloads || null, 
      burn_after_reading ? 1 : 0, retrieval_step ? 1 : 0,
      deleteTokenHash, auth ? auth.userId : null
    ).run();

    // If this was part of a request, enforce caps + link
    if (request_id) {
      const REQUEST_LIFETIME_CAP = 50;
      const REQUEST_HOURLY_CAP = 20;
      const NOTIFY_HOURLY_CAP = 5;

      const lifetimeCount = await env.DB.prepare(
        'SELECT COUNT(*) as c FROM request_uploads WHERE request_id = ?'
      ).bind(request_id).first<{ c: number }>();
      if ((lifetimeCount?.c ?? 0) >= REQUEST_LIFETIME_CAP) {
        return new Response(JSON.stringify({ ok: false, error: 'This request has reached its upload limit.' }), {
          status: 429,
          headers: { 'content-type': 'application/json' },
        });
      }

      const hourBucket = Math.floor(Date.now() / (60 * 60 * 1000));
      const hourlyKey = `req_uploads:${request_id}:${hourBucket}`;
      const hourlyCount = parseInt((await env.RATE_LIMITER.get(hourlyKey)) || '0', 10);
      if (hourlyCount >= REQUEST_HOURLY_CAP) {
        return new Response(JSON.stringify({ ok: false, error: 'Too many uploads to this request right now. Try again later.' }), {
          status: 429,
          headers: { 'content-type': 'application/json' },
        });
      }
      await env.RATE_LIMITER.put(hourlyKey, String(hourlyCount + 1), { expirationTtl: 60 * 60 * 2 });

      await env.DB.prepare(`
        INSERT INTO request_uploads (id, request_id, file_id, uploaded_at)
        VALUES (?, ?, ?, ?)
      `).bind(crypto.randomUUID(), request_id, id, Date.now()).run();

      // Notify request owner (rate limited)
      if (env.RESEND_API_KEY) {
        ctx.waitUntil((async () => {
          try {
            const notifyKey = `req_notify:${request_id}:${hourBucket}`;
            const notifyCount = parseInt((await env.RATE_LIMITER.get(notifyKey)) || '0', 10);
            if (notifyCount >= NOTIFY_HOURLY_CAP) {
              console.log(`Notify rate limit hit for request ${request_id}, skipping`);
              return;
            }
            await env.RATE_LIMITER.put(notifyKey, String(notifyCount + 1), { expirationTtl: 60 * 60 * 2 });

            const reqRow = await env.DB.prepare(
              'SELECT fr.title, u.email FROM file_requests fr JOIN users u ON u.id = fr.user_id WHERE fr.id = ?'
            ).bind(request_id).first<{ title: string | null; email: string }>();
            if (!reqRow?.email) return;
            const origin = new URL(request.url).origin;
            const vaultUrl = `${origin}/app/vault`;
            const { subject, html } = requestUploadEmail(filename, reqRow.title, vaultUrl);
            const r = await sendEmail(env, { to: reqRow.email, subject, html });
            if (!r.ok) console.error('Request upload notify failed:', r.error);
          } catch (e) {
            console.error('Request upload notify error:', e);
          }
        })());
      }
    }

    return new Response(JSON.stringify({ ok: true, id, deleteToken }), {
      headers: { 'content-type': 'application/json' },
    });
  } catch (error) {
    console.error('Multipart upload complete error:', error);
    return new Response(JSON.stringify({ ok: false, error: error instanceof Error ? error.message : 'Failed to complete upload' }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    });
  }
};
