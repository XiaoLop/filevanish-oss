type Env = {
  BUCKET_APAC_SG: R2Bucket;
  DB: D1Database;
};

interface PurgeItem {
  id: string;
  token: string;
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  const { env, request } = ctx;

  try {
    const items = await request.json() as PurgeItem[];
    if (!Array.isArray(items)) {
      return json({ ok: false, error: 'Invalid request format' }, 400);
    }

    const results = {
      success: [] as string[],
      failed: [] as string[]
    };

    for (const item of items) {
      const { id, token: deleteToken } = item;

      try {
        // Hash the provided token
        const deleteTokenHashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(deleteToken));
        const deleteTokenHash = btoa(String.fromCharCode(...new Uint8Array(deleteTokenHashBuffer)));

        // Find file and verify token
        const file = await env.DB.prepare(
          'SELECT id, r2_key, delete_token_hash FROM files WHERE id = ? OR slug = ?'
        ).bind(id, id).first();

        if (!file || (file as any).delete_token_hash !== deleteTokenHash) {
          results.failed.push(id);
          continue;
        }

        const rowData = file as any;

        try { await env.BUCKET_APAC_SG.delete(rowData.r2_key); } catch {}
        try { await env.DB.prepare('DELETE FROM downloads WHERE file_id = ?').bind(rowData.id).run(); } catch {}
        try { await env.DB.prepare('DELETE FROM request_uploads WHERE file_id = ?').bind(rowData.id).run(); } catch {}
        await env.DB.prepare('DELETE FROM files WHERE id = ?').bind(rowData.id).run();

        results.success.push(id);
      } catch (e) {
        console.error(`Purge error for ${id}:`, e);
        results.failed.push(id);
      }
    }

    return json({ ok: true, results });
  } catch (error) {
    console.error('Bulk purge error:', error);
    return json({ ok: false, error: 'Failed to process bulk purge' }, 500);
  }
};
