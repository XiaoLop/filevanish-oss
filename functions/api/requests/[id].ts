type Env = {
  DB: D1Database;
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

export const onRequestGet: PagesFunction<Env> = async (ctx) => {
  const { env, params } = ctx;
  const id = params.id as string;

  try {
    const requestRow = await env.DB.prepare(
      'SELECT id, slug, max_size_bytes, allowed_types, expires_at, created_at, password_hash, title, requester_name FROM file_requests WHERE slug = ?'
    ).bind(id).first();

    if (!requestRow) {
      return json({ ok: false, error: 'Request link not found' }, 404);
    }

    const rowData = requestRow as any;
    if (rowData.expires_at && rowData.expires_at < Date.now()) {
      return json({ ok: false, error: 'Request link expired' }, 410);
    }

    // Also get if any files have already been uploaded to this request
    const uploads = await env.DB.prepare(
      'SELECT f.id, f.filename, f.size_bytes, f.created_at FROM files f JOIN request_uploads ru ON f.id = ru.file_id WHERE ru.request_id = ?'
    ).bind(rowData.id).all();

    return json({
      ok: true,
      request: {
        id: rowData.id,
        slug: rowData.slug,
        max_size_bytes: rowData.max_size_bytes,
        allowed_types: rowData.allowed_types,
        expires_at: rowData.expires_at,
        password_hash: rowData.password_hash,
        title: rowData.title,
        requester_name: rowData.requester_name,
        uploads: uploads.results,
      },
    });
  } catch (error) {
    console.error('Request meta error:', error);
    return json({ ok: false, error: 'Failed to fetch request metadata' }, 500);
  }
};
