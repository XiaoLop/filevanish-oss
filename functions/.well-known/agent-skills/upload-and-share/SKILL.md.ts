export const onRequestGet: PagesFunction = async () => {
  const md = `# Upload and Share a File

Upload an encrypted file to FileVanish and receive a secure share link.

## Prerequisites

- A file to share (up to 100 MB free, 2 GB with Pro)
- For Pro features: authenticated session via magic link

## Steps

### 1. Initialize the upload

\`\`\`
POST /api/upload/init
Content-Type: application/json

{
  "filename": "document.pdf",
  "type": "application/pdf",
  "size_bytes": 1048576,
  "encryption_mode": "quick"
}
\`\`\`

Response:
\`\`\`json
{ "ok": true, "uploadId": "...", "key": "uploads/{id}/document.pdf", "id": "uuid" }
\`\`\`

### 2. Encrypt the file client-side

Use AES-256-GCM encryption in the browser before uploading:
- **quick**: Generate a random key, include it in the share URL fragment
- **password**: Derive key from user password via PBKDF2 (100k iterations, SHA-256)
- **generated**: Auto-generate a secure 4-word passphrase, derive key from it

Split into 10MB chunks, each encrypted with an incrementing IV counter.

### 3. Upload parts

\`\`\`
POST /api/upload/part
Content-Type: application/json

{
  "uploadId": "...",
  "key": "uploads/{id}/document.pdf",
  "partNumber": 1,
  "etag": "..."
}
\`\`\`

### 4. Complete the upload

\`\`\`
POST /api/upload/complete
Content-Type: application/json

{
  "uploadId": "...",
  "key": "...",
  "parts": [...],
  "id": "uuid",
  "filename": "document.pdf",
  "content_type": "application/pdf",
  "encryption_mode": "quick",
  "iv": "base64-encoded-iv",
  "encrypted_blob_hash": "sha256-hash",
  "size_bytes": 1048576,
  "expires_at": 604800000,
  "max_downloads": 5,
  "burn_after_reading": false,
  "retrieval_step": true
}
\`\`\`

Response:
\`\`\`json
{ "ok": true, "id": "uuid", "deleteToken": "management-token" }
\`\`\`

### 5. Share the link

The share URL is: \`https://filevanish.com/s/{id}#{raw_key}\`

The key fragment after \`#\` is never sent to the server — only the recipient's browser can decrypt.

## Pricing & Limits

| Option | Free | Pro ($5/mo) |
|--------|------|-----|
| Max file size | 100 MB | 2 GB |
| Encryption modes | quick | quick, password, generated |
| Expiry | 1h, 1d, 7d | 1h, 1d, 7d, 30d |
| Max views | 5, 10, 25 | unlimited |
| Burn after reading | No | Yes |
| File requests | No | Yes |
| Daily uploads | 10 | Unlimited |
`;

  return new Response(md, {
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      'access-control-allow-origin': '*',
    },
  });
};
