type Env = {
  DB: D1Database;
};

export const onRequestGet: PagesFunction<Env> = async (ctx) => {
  const { env, params, request, next } = ctx;
  const id = params.id as string;
  const url = new URL(request.url);

  // 1. Check if the requester is a social media crawler
  const userAgent = request.headers.get('user-agent') || '';
  const isCrawler = /twitterbot|facebookexternalhit|linkedinbot|slackbot|discordbot|googlebot/i.test(userAgent);

  // If not a crawler, just serve the regular index.html (SPA handles it)
  if (!isCrawler) {
    return next();
  }

  try {
    // 2. Fetch metadata for the file
    let file = await env.DB.prepare(
      'SELECT filename, size_bytes, encryption_mode FROM files WHERE slug = ? OR id = ?'
    ).bind(id, id).first();

    if (!file) {
      return next();
    }

    const rowData = file as any;
    const fileSize = (rowData.size_bytes / (1024 * 1024)).toFixed(2) + ' MB';
    const title = `Secure File: ${rowData.filename}`;
    const description = `A ${fileSize} encrypted file is waiting for you in the FileVanish Vault. Zero-Knowledge, high-speed, and secure.`;

    // 3. Fetch the original index.html
    const response = await next();
    const html = await response.text();

    // 4. Inject dynamic meta tags
    const modifiedHtml = html
      .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
      .replace(/<meta property="og:title" content=".*?" \/>/, `<meta property="og:title" content="${title}" />`)
      .replace(/<meta property="og:description" content=".*?" \/>/, `<meta property="og:description" content="${description}" />`)
      .replace(/<meta name="twitter:title" content=".*?" \/>/, `<meta name="twitter:title" content="${title}" />`)
      .replace(/<meta name="twitter:description" content=".*?" \/>/, `<meta name="twitter:description" content="${description}" />`)
      .replace(/<meta property="og:image" content=".*?" \/>/, `<meta property="og:image" content="https://filevanish.com/og-image.png?v=vault-v3" />`)
      .replace(/<meta name="twitter:image" content=".*?" \/>/, `<meta name="twitter:image" content="https://filevanish.com/og-image.png?v=vault-v3" />`)
      .replace(/<meta property="og:url" content=".*?" \/>/, `<meta property="og:url" content="${url.href}" />`)
      .replace(/<meta name="twitter:url" content=".*?" \/>/, `<meta name="twitter:url" content="${url.href}" />`);

    return new Response(modifiedHtml, {
      headers: { 'content-type': 'text/html;charset=UTF-8' },
    });
  } catch (error) {
    console.error('OG Injection error:', error);
    return next();
  }
};
