// Infinite Flight's OpenID configuration, as Supabase needs it. Their own document
// (https://api.infiniteflight.com/auth/.well-known/openid-configuration) lists the endpoints without the /auth
// prefix they actually live under (404), so the `custom:infinite-flight` provider is pointed at this copy instead.
// If sign-in breaks, compare the two first.
const AUTH = "https://api.infiniteflight.com/auth"

export const ifOpenIdConfiguration = {
  issuer: "https://auth.infiniteflight.com/",
  authorization_endpoint: `${AUTH}/v2/connect/authorize`,
  token_endpoint: `${AUTH}/v2/connect/token`,
  jwks_uri: `${AUTH}/.well-known/jwks`,
  response_types_supported: ["code"],
  subject_types_supported: ["public"],
  id_token_signing_alg_values_supported: ["RS256"],
  // Only who the pilot is: Infinite Flight's data rules let us keep the account link, not their name or picture.
  scopes_supported: ["openid"],
  token_endpoint_auth_methods_supported: ["client_secret_post", "client_secret_basic"],
  code_challenge_methods_supported: ["S256"],
}
