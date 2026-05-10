export const onRequestGet: PagesFunction = async (ctx) => {
  const origin = new URL(ctx.request.url).origin;

  const catalog = {
    linkset: [
      {
        anchor: `${origin}/.well-known/api-catalog`,
        item: [
          {
            href: `${origin}/api/upload/init`,
            title: "Initialize Upload",
            type: "application/json",
            method: "POST",
            description: "Create upload session, enforce tier limits, generate R2 credentials"
          },
          {
            href: `${origin}/api/upload/part`,
            title: "Upload Part (PUT)",
            type: "application/json",
            method: "POST",
            description: "Record a completed multipart upload part"
          },
          {
            href: `${origin}/api/upload/complete`,
            title: "Complete Upload",
            type: "application/json",
            method: "POST",
            description: "Finalize upload, save metadata to D1, enforce tier limits"
          },
          {
            href: `${origin}/api/meta/{id}`,
            title: "File Metadata",
            type: "application/json",
            method: "GET, DELETE, PATCH",
            description: "Get/delete/update file metadata. DELETE requires token or session."
          },
          {
            href: `${origin}/d/{id}`,
            title: "Download Encrypted Data",
            type: "application/octet-stream",
            method: "POST",
            description: "Download encrypted blob. Increments download count."
          },
          {
            href: `${origin}/api/auth/magic-link`,
            title: "Send Magic Link",
            type: "application/json",
            method: "POST",
            description: "Send sign-in email via Resend"
          },
          {
            href: `${origin}/api/auth/verify`,
            title: "Verify Magic Link",
            type: "application/json",
            method: "GET",
            description: "Verify token from magic link, set session cookie"
          },
          {
            href: `${origin}/api/auth/me`,
            title: "Current User",
            type: "application/json",
            method: "GET",
            description: "Return authenticated user info and tier"
          },
          {
            href: `${origin}/api/auth/logout`,
            title: "Sign Out",
            type: "application/json",
            method: "POST",
            description: "Clear session cookie"
          },
          {
            href: `${origin}/api/requests/create`,
            title: "Create File Request",
            type: "application/json",
            method: "POST",
            description: "Pro only. Create secure upload request link"
          },
          {
            href: `${origin}/api/vault`,
            title: "Vault Files",
            type: "application/json",
            method: "GET",
            description: "List authenticated user's files"
          },
          {
            href: `${origin}/api/vault/{id}`,
            title: "Vault File Action",
            type: "application/json",
            method: "DELETE",
            description: "Revoke file via session auth (deletes R2 + D1)"
          },
          {
            href: `${origin}/api/vault/sync`,
            title: "Vault Sync Stats",
            type: "application/json",
            method: "POST",
            description: "Bulk fetch live stats for files (downloads, expiry, active)"
          },
          {
            href: `${origin}/api/vault/purge`,
            title: "Vault Purge",
            type: "application/json",
            method: "POST",
            description: "Bulk revoke all files"
          }
        ],
        "service-doc": [
          {
            href: `${origin}/docs`,
            type: "text/html",
            title: "API Documentation"
          }
        ],
        "service-desc": [
          {
            href: `${origin}/.well-known/api-catalog`,
            type: "application/linkset+json",
            title: "API Catalog (RFC 9727)"
          }
        ],
        "mcp-server": [
          {
            href: `${origin}/.well-known/mcp/server-card.json`,
            type: "application/json",
            title: "MCP Server Card"
          }
        ]
      }
    ]
  };

  return new Response(JSON.stringify(catalog, null, 2), {
    headers: {
      'content-type': 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
      'access-control-allow-origin': '*',
    },
  });
};
