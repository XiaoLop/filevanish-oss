export const onRequestGet: PagesFunction = async (ctx) => {
  const origin = new URL(ctx.request.url).origin;

  const meta = {
    resource: `${origin}/api/`,
    authorization_servers: [origin],
    scopes_supported: ["vault:read", "vault:write", "upload", "billing"],
    bearer_methods_supported: ["header"],
    resource_documentation: `${origin}/docs`,
  };

  return new Response(JSON.stringify(meta, null, 2), {
    headers: {
      'content-type': 'application/json',
      'access-control-allow-origin': '*',
    },
  });
};
