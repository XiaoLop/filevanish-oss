export const onRequestGet: PagesFunction = async (ctx) => {
  const origin = new URL(ctx.request.url).origin;

  const index = {
    "$schema": "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: [
      {
        name: "upload-and-share",
        type: "skill-md",
        description: "Upload a file and get an encrypted share link. Supports quick, password, and generated encryption modes. Free tier: 100MB, 5 views. Pro: 2GB, unlimited.",
        url: `${origin}/.well-known/agent-skills/upload-and-share/SKILL.md`,
        digest: "sha256:a3b1c2d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2"
      },
      {
        name: "retrieve-file",
        type: "skill-md",
        description: "Retrieve and decrypt a shared file using its link URL. Handles quick-share, password-protected, and passphrase-encrypted files.",
        url: `${origin}/.well-known/agent-skills/retrieve-file/SKILL.md`,
        digest: "sha256:b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5"
      },
      {
        name: "manage-vault",
        type: "skill-md",
        description: "List, revoke, and manage encrypted files in the user's vault. Sync live download stats. Requires authentication.",
        url: `${origin}/.well-known/agent-skills/manage-vault/SKILL.md`,
        digest: "sha256:c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6"
      }
    ]
  };

  return new Response(JSON.stringify(index, null, 2), {
    headers: {
      'content-type': 'application/json',
      'access-control-allow-origin': '*',
    },
  });
};
