export const onRequestGet: PagesFunction = async () => {
  const md = `# Retrieve a Shared File

Access and decrypt a file shared via FileVanish using its link URL.

## Steps

### 1. Get file metadata

\`\`\`
GET /api/meta/{id}
\`\`\`

Response (quick-share / no password):
\`\`\`json
{
  "ok": true,
  "file": {
    "id": "uuid",
    "filename": "document.pdf",
    "content_type": "application/pdf",
    "size_bytes": 1048576,
    "encryption_mode": "quick",
    "iv": "base64-iv",
    "downloads": 0,
    "expires_at": 1747651200000,
    "burn_after_reading": 0,
    "retrieval_step": 1
  }
}
\`\`\`

Response (password-protected, no/incorrect password):
\`\`\`json
{
  "ok": true,
  "file": {
    "id": "uuid",
    "filename": "document.pdf",
    "size_bytes": 1048576,
    "encryption_mode": "password",
    "requires_password": true,
    "salt": "base64-salt",
    "key_iv": "base64-key-iv",
    "encrypted_key": "base64-encrypted-key",
    "iv": "base64-iv"
  }
}
\`\`\`

### 2. Authenticate if required

For password/generated encryption, provide SHA-256 hash of password:
\`\`\`
GET /api/meta/{id}?ph={base64-sha256-of-password}
\`\`\`

### 3. Download encrypted blob

\`\`\`
POST /d/{id}
\`\`\`

Returns the raw encrypted binary data as ArrayBuffer.

### 4. Decrypt client-side

**Quick share**: Use the key from URL fragment (\`#key\`) directly as AES-256-GCM key.

**Password/Generated**: 
1. Derive key from password via PBKDF2 (SHA-256, 100k iterations, salt from metadata)
2. Decrypt the \`encrypted_key\` using derived key + \`key_iv\`
3. Use decrypted key to decrypt the file chunks with incrementing IV

Split encrypted blob into 10MB+16-byte chunks (10MB data + 16-byte GCM tag each).

### 5. Handle special cases

- **Burn after reading**: File is automatically deleted after first view
- **Retrieval step**: Must confirm intent to view before decryption begins
- **Expired**: Returns 410 Gone
- **Download limit reached**: Returns 410 Gone with "Download limit reached"

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | Metadata available |
| 404 | File not found |
| 410 | File expired or download limit reached |
| 429 | Too many failed password attempts |
`;

  return new Response(md, {
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      'access-control-allow-origin': '*',
    },
  });
};
