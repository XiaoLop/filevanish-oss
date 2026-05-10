import { authenticate } from '../../lib/auth';

type Env = { DB: D1Database; RATE_LIMITER: KVNamespace };

export const onRequestGet: PagesFunction<Env> = async (ctx) => {
  const auth = await authenticate(ctx.request, ctx.env);
  if (!auth) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'content-type': 'application/json' } });
  }

  const files = await ctx.env.DB.prepare(
    `SELECT id, slug, filename, content_type, size_bytes, encryption_mode, 
            created_at, expires_at, max_downloads, burn_after_reading, retrieval_step
     FROM files 
     WHERE user_id = ? 
     ORDER BY created_at DESC 
     LIMIT 100`
  ).bind(auth.userId).all();

  const stats = await ctx.env.DB.prepare(
    `SELECT f.id, f.max_downloads, f.burn_after_reading, f.expires_at,
            (SELECT COUNT(*) FROM downloads WHERE file_id = f.id) as download_count
     FROM files f
     WHERE f.user_id = ?
     ORDER BY f.created_at DESC
     LIMIT 100`
  ).bind(auth.userId).all();

  const statsMap: Record<string, any> = {};
  for (const row of (stats.results || [])) {
    statsMap[row.id as string] = {
      downloads: row.download_count as number,
      maxDownloads: row.max_downloads as number,
      active: (!row.expires_at || (row.expires_at as number) > Date.now()) && (!row.max_downloads || (row.download_count as number) < (row.max_downloads as number)),
      expires_at: row.expires_at as number | null,
      burnAfterReading: (row.burn_after_reading as number) === 1,
    };
  }

  return new Response(JSON.stringify({ 
    ok: true, 
    files: files.results || [],
    stats: statsMap,
  }), { headers: { 'content-type': 'application/json' } });
};
