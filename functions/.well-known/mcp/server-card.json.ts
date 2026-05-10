export const onRequestGet: PagesFunction = async (ctx) => {
  const origin = new URL(ctx.request.url).origin;

  const card = {
    serverInfo: {
      name: "filevanish",
      version: "2.0.0",
      description: "Zero-knowledge encrypted file sharing API with tier-based access control"
    },
    transport: {
      type: "streamable-http",
      endpoint: `${origin}/mcp`
    },
    capabilities: {
      tools: true,
      resources: true,
      prompts: false
    },
    tools: [
      {
        name: "upload-file",
        description: "Initialize an encrypted file upload. Returns uploadId, key, and id for subsequent part uploads and completion.",
        inputSchema: {
          type: "object",
          properties: {
            filename: { type: "string", description: "Name of the file" },
            type: { type: "string", description: "MIME type of the file" },
            size_bytes: { type: "number", description: "File size in bytes" },
            encryption_mode: { type: "string", enum: ["quick", "password", "generated"], description: "Encryption mode: quick (key in URL), password, or auto-generated passphrase" }
          },
          required: ["filename", "type", "size_bytes"]
        }
      },
      {
        name: "get-file-metadata",
        description: "Retrieve metadata for a shared file by ID. Returns filename, size, encryption mode, download count, expiry, and active status.",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "File ID or slug" }
          },
          required: ["id"]
        }
      },
      {
        name: "revoke-file",
        description: "Delete a shared file, its encrypted data from R2, and all metadata from D1. Requires delete token or authenticated session.",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "File ID" },
            token: { type: "string", description: "Delete token returned at upload time (alternative to session auth)" }
          },
          required: ["id"]
        }
      },
      {
        name: "create-file-request",
        description: "Pro only. Create a secure request link for others to upload files to you. Requires authenticated Pro session.",
        inputSchema: {
          type: "object",
          properties: {
            title: { type: "string", description: "Title of the request" },
            max_size_bytes: { type: "number", description: "Max file size in bytes (default 2GB)" },
            expires_in_ms: { type: "number", description: "Expiry duration in milliseconds" },
            password: { type: "string", description: "Password for the request" }
          },
          required: ["title", "password"]
        }
      },
      {
        name: "list-vault-files",
        description: "List files in the authenticated user's vault with download stats and active status.",
        inputSchema: {
          type: "object",
          properties: {}
        }
      },
      {
        name: "get-pricing",
        description: "Get FileVanish pricing and tier information. No authentication required.",
        inputSchema: {
          type: "object",
          properties: {}
        }
      }
    ],
    tiers: {
      free: {
        max_file_size: "100 MB",
        encryption_modes: ["quick"],
        expiry_options: ["1h", "1d", "7d"],
        max_views_per_link: 5,
        daily_uploads: 10
      },
      pro: {
        price: "$5/month or $48/year",
        max_file_size: "2 GB",
        encryption_modes: ["quick", "password", "generated"],
        expiry_options: ["1h", "1d", "7d", "30d"],
        max_views: "unlimited",
        features: ["burn_after_reading", "file_requests", "cloud_vault", "passphrase_protection"]
      }
    }
  };

  return new Response(JSON.stringify(card, null, 2), {
    headers: {
      'content-type': 'application/json',
      'access-control-allow-origin': '*',
    },
  });
};
