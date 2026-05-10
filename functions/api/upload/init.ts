type Env = {
  BUCKET_APAC_SG: R2Bucket;
  DB: D1Database;
  RATE_LIMITER: KVNamespace;
};

import { authenticate } from '../../lib/auth';
import { TIERS } from '../../lib/tiers';

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  const { env, request } = ctx;
  try {
    const body = await request.json() as { filename: string; type: string; size_bytes?: number; encryption_mode?: string; burn_after_reading?: boolean };
    const { filename, type, size_bytes, encryption_mode, burn_after_reading } = body;
    
    if (!filename || !type) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing filename or type' }), {
        status: 400,
        headers: { 'content-type': 'application/json' },
      });
    }

    const auth = await authenticate(request, env);
    const tier: 'free' | 'pro' = auth ? auth.tier : 'free';
    const tierConfig = TIERS[tier];

    if (size_bytes !== undefined && size_bytes > tierConfig.maxSizeBytes) {
      return new Response(JSON.stringify({ ok: false, error: `File exceeds ${tierConfig.maxSizeDisplay} limit for your plan` }), {
        status: 413,
        headers: { 'content-type': 'application/json' },
      });
    }

    if (encryption_mode && !(tierConfig.encryptionModes as readonly string[]).includes(encryption_mode)) {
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

    if (tier !== 'pro') {
      const today = new Date().toISOString().slice(0, 10);
      const rlKey = `uploads:${today}:${auth ? auth.userId : request.headers.get('cf-connecting-ip') || 'anon'}`;
      const current = parseInt((await env.RATE_LIMITER.get(rlKey)) || '0', 10);
      if (current >= tierConfig.monthlyLimit) {
        return new Response(JSON.stringify({ ok: false, error: `Daily upload limit reached (${tierConfig.monthlyLimit}/day). Upgrade to Pro for unlimited uploads.` }), {
          status: 429,
          headers: { 'content-type': 'application/json' },
        });
      }
      await env.RATE_LIMITER.put(rlKey, String(current + 1), { expirationTtl: 86400 });
    }

    const id = crypto.randomUUID();
    const key = `uploads/${id}/${filename}`;
    
    const upload = await env.BUCKET_APAC_SG.createMultipartUpload(key, {
      httpMetadata: { contentType: type }
    });
    
    return new Response(JSON.stringify({ 
      ok: true,
      uploadId: upload.uploadId, 
      key: upload.key,
      id
    }), {
      headers: { 'content-type': 'application/json' },
    });
  } catch (error) {
    console.error('Multipart upload init error:', error);
    return new Response(JSON.stringify({ ok: false, error: 'Failed to initialize upload' }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    });
  }
};
