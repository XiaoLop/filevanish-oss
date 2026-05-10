type Env = {
  DB: D1Database;
};

interface SyncItem {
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
    const items = await request.json() as SyncItem[];
    if (!Array.isArray(items)) {
      return json({ ok: false, error: 'Invalid request format' }, 400);
    }

    const results: Record<string, any> = {};

    for (const item of items) {
      const { id, token } = item;
      
      // Hash the provided token
      const deleteTokenHashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
      const deleteTokenHash = btoa(String.fromCharCode(...new Uint8Array(deleteTokenHashBuffer)));

      // 1. Check if it's a normal file
      const file = await env.DB.prepare(
        'SELECT id, downloads, max_downloads, expires_at, burn_after_reading, delete_token_hash FROM files WHERE id = ? OR slug = ?'
      ).bind(id, id).first();

      if (file && (file as any).delete_token_hash === deleteTokenHash) {
        const rowData = file as any;
        const { results: logs } = await env.DB.prepare(
          'SELECT downloaded_at FROM downloads WHERE file_id = ? ORDER BY downloaded_at DESC'
        ).bind(rowData.id).all();

        results[id] = {
          active: true,
          downloads: rowData.downloads,
          max_downloads: rowData.max_downloads,
          expires_at: rowData.expires_at,
          burn_after_reading: rowData.burn_after_reading === 1,
          view_logs: logs.map((l: any) => l.downloaded_at)
        };
        continue;
      }

      // 2. Check if it's an inbound request channel
      const requestRow = await env.DB.prepare(
        'SELECT id, expires_at, delete_token_hash FROM file_requests WHERE id = ? OR slug = ?'
      ).bind(id, id).first();

      if (requestRow) {
        const rowData = requestRow as any;
        
        // Ownership verification (Permissive for legacy entries)
        if (rowData.delete_token_hash) {
          if (rowData.delete_token_hash !== deleteTokenHash) {
            results[id] = { active: false };
            continue;
          }
        }

        const { results: uploads } = await env.DB.prepare(
          'SELECT f.id, f.filename, f.size_bytes, f.created_at, f.encryption_mode, f.iv FROM files f JOIN request_uploads ru ON f.id = ru.file_id WHERE ru.request_id = ? ORDER BY f.created_at DESC'
        ).bind(rowData.id).all();

        results[id] = {
          active: true,
          is_request: true,
          downloads: uploads.length,
          expires_at: rowData.expires_at,
          uploads: uploads.map((u: any) => ({
            id: u.id,
            filename: u.filename,
            size: u.size_bytes,
            timestamp: u.created_at,
            mode: u.encryption_mode,
            iv: u.iv
          }))
        };
        continue;
      }

      results[id] = { active: false };
    }

    return json({ ok: true, stats: results });
  } catch (error) {
    console.error('Vault sync error:', error);
    return json({ ok: false, error: 'Failed to sync vault' }, 500);
  }
};
