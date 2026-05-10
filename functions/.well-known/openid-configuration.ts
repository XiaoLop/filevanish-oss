export const onRequestGet: PagesFunction = async (ctx) => {
  const origin = new URL(ctx.request.url).origin;

  const config = {
    issuer: origin,
    authorization_endpoint: `${origin}/api/auth/magic-link`,
    token_endpoint: `${origin}/api/auth/verify`,
    jwks_uri: `${origin}/.well-known/jwks.json`,
    response_types_supported: ["token"],
    grant_types_supported: ["magic_link"],
    subject_types_supported: ["public"],
    id_token_signing_alg_values_supported: ["RS256"],
    scopes_supported: ["openid", "profile"],
    token_endpoint_auth_methods_supported: ["none"],
    claims_supported: ["sub", "email", "tier"],
    code_flow_methods_supported: [],
    service_documentation: `${origin}/docs`,
  };

  return new Response(JSON.stringify(config, null, 2), {
    headers: {
      'content-type': 'application/json',
      'access-control-allow-origin': '*',
    },
  });
};
