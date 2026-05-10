function shell(inner: string): string {
  return `
    <div style="max-width:480px;margin:0 auto;font-family:system-ui,-apple-system,sans-serif;padding:32px;background:#09090B;color:#FAFAFA;border-radius:12px;border:1px solid #27272A;">
      <div style="text-align:center;margin-bottom:24px;">
        <h1 style="font-size:24px;font-weight:700;margin:0;">FileVanish</h1>
      </div>
      ${inner}
      <div style="margin-top:32px;padding-top:16px;border-top:1px solid #27272A;text-align:center;">
        <p style="color:#52525B;font-size:12px;margin:0;">FileVanish &middot; End-to-end encrypted file sharing</p>
      </div>
    </div>
  `;
}

function btn(href: string, label: string): string {
  return `
    <div style="text-align:center;margin:32px 0;">
      <a href="${href}" style="display:inline-block;background:#6366F1;color:#FFFFFF;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;font-size:16px;">${label}</a>
    </div>
  `;
}

export function magicLinkEmail(magicUrl: string): { subject: string; html: string } {
  return {
    subject: 'Sign in to FileVanish',
    html: shell(`
      <p style="color:#A1A1AA;font-size:14px;margin:8px 0 0;text-align:center;">Click the button below to sign in.</p>
      ${btn(magicUrl, 'Sign in to FileVanish')}
      <p style="color:#71717A;font-size:13px;text-align:center;margin:24px 0 0;">This link expires in 10 minutes. If you didn't request this, you can safely ignore this email.</p>
    `),
  };
}

export function welcomeEmail(appUrl: string): { subject: string; html: string } {
  return {
    subject: 'Welcome to FileVanish',
    html: shell(`
      <h2 style="color:#FAFAFA;font-size:20px;font-weight:600;margin:0 0 8px;text-align:center;">Welcome aboard.</h2>
      <p style="color:#A1A1AA;font-size:14px;line-height:1.6;margin:16px 0;">Your account is ready. Files you share are encrypted in your browser before they ever reach our servers — we literally can't see them.</p>
      <p style="color:#A1A1AA;font-size:14px;line-height:1.6;margin:16px 0;">A few things you can try:</p>
      <ul style="color:#A1A1AA;font-size:14px;line-height:1.8;padding-left:20px;margin:8px 0;">
        <li>Send a file with a self-destructing link</li>
        <li>Set an expiry or download limit</li>
        <li>Request files from someone (Pro)</li>
        <li>Upgrade for 2GB uploads, password protection, burn-after-reading</li>
      </ul>
      ${btn(appUrl, 'Open FileVanish')}
      <p style="color:#71717A;font-size:13px;text-align:center;margin:24px 0 0;">Reply to this email if you have any questions.</p>
    `),
  };
}

export function burnConfirmEmail(filename: string): { subject: string; html: string } {
  return {
    subject: `🔥 "${filename}" was opened and destroyed`,
    html: shell(`
      <h2 style="color:#FAFAFA;font-size:20px;font-weight:600;margin:0 0 8px;text-align:center;">File burned.</h2>
      <p style="color:#A1A1AA;font-size:14px;line-height:1.6;margin:16px 0;text-align:center;">Your burn-after-reading file <strong style="color:#FAFAFA;">${escapeHtml(filename)}</strong> was downloaded and has now been permanently destroyed.</p>
      <p style="color:#A1A1AA;font-size:14px;line-height:1.6;margin:16px 0;text-align:center;">No copy remains on our servers. The link no longer works.</p>
      <p style="color:#71717A;font-size:13px;text-align:center;margin:24px 0 0;">If this wasn't expected, the recipient may have shared the link.</p>
    `),
  };
}

export function requestUploadEmail(
  filename: string,
  requestTitle: string | null,
  vaultUrl: string
): { subject: string; html: string } {
  const titleLine = requestTitle
    ? `<p style="color:#A1A1AA;font-size:14px;line-height:1.6;margin:8px 0;text-align:center;">For your request: <strong style="color:#FAFAFA;">${escapeHtml(requestTitle)}</strong></p>`
    : '';
  return {
    subject: `📥 New file uploaded: ${filename}`,
    html: shell(`
      <h2 style="color:#FAFAFA;font-size:20px;font-weight:600;margin:0 0 8px;text-align:center;">A file was uploaded to your request.</h2>
      <p style="color:#A1A1AA;font-size:14px;line-height:1.6;margin:16px 0;text-align:center;"><strong style="color:#FAFAFA;">${escapeHtml(filename)}</strong></p>
      ${titleLine}
      ${btn(vaultUrl, 'Open in vault')}
      <p style="color:#71717A;font-size:13px;text-align:center;margin:24px 0 0;">The file is encrypted end-to-end. Decrypt it from your vault to view.</p>
    `),
  };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
