export const onRequestGet: PagesFunction = async () => {
  const md = `# Manage Vault Files

List, monitor, and revoke encrypted files in the user's vault.

## Authentication

All vault endpoints require an authenticated session cookie.
Sign in via magic link:

1. \`POST /api/auth/magic-link\` with \`{"email": "user@example.com"}\`
2. Click the link in the email (sets session cookie)
3. All subsequent requests include the cookie automatically

## Endpoints

### List vault files

\`\`\`
GET /api/vault
\`\`\`

Returns the authenticated user's files with download stats and active status.

### Revoke a file (authenticated)

\`\`\`
DELETE /api/vault/{id}
\`\`\`

Deletes the file from R2 storage, child records (downloads, request_uploads), and D1 metadata. Requires the file to belong to the authenticated user.

### Revoke a file (via delete token)

\`\`\`
DELETE /api/meta/{id}?token={deleteToken}
\`\`\`

Works without authentication if you have the management token returned at upload time.

### Sync live stats

\`\`\`
POST /api/vault/sync
Content-Type: application/json

[{"id": "file-id", "token": "delete-token"}]
\`\`\`

Returns download counts, expiry info, max downloads, and active status for each file.

### Bulk purge all files

\`\`\`
POST /api/vault/purge
\`\`\`

Revokes all files belonging to the authenticated user.

## File Object

| Field | Type | Description |
|-------|------|-------------|
| id | string | Unique file identifier |
| slug | string | Optional URL-friendly slug |
| filename | string | Original filename |
| content_type | string | MIME type |
| size_bytes | number | File size |
| encryption_mode | string | quick, password, or generated |
| created_at | number | Upload timestamp (ms) |
| expires_at | number | Expiry timestamp (ms), null = never |
| max_downloads | number | View limit, null = unlimited |
| user_id | string | Owner's user ID (if authenticated) |

## Tiers

| Feature | Free | Pro ($5/mo) |
|---------|------|-----|
| Max file size | 100 MB | 2 GB |
| Daily uploads | 10 | Unlimited |
| Max views per link | 5 | Unlimited |
| Burn after reading | No | Yes |
| File requests | No | Yes |
`;

  return new Response(md, {
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      'access-control-allow-origin': '*',
    },
  });
};
