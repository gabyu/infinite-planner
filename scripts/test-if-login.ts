// Run with `pnpm test:if-login`. Plain asserts: the project has no test runner.
import assert from "node:assert/strict"
import { parseProvider, supabaseProviderId } from "@/lib/auth/providers"
import { ifOpenIdConfiguration as oidc } from "@/lib/auth/if-discovery"

assert.equal(parseProvider("infinite-flight", true), "infinite-flight")
assert.equal(parseProvider("infinite-flight", false), "discord")
assert.equal(parseProvider("apple", true), "discord")
assert.equal(parseProvider(null, true), "discord")
assert.equal(supabaseProviderId("infinite-flight"), "custom:infinite-flight")
assert.equal(supabaseProviderId("discord"), "discord")
// The issuer must match the `iss` of the signed ID token to the character; every endpoint lives under /auth.
assert.equal(oidc.issuer, "https://auth.infiniteflight.com/")
assert.equal(oidc.authorization_endpoint, "https://api.infiniteflight.com/auth/v2/connect/authorize")
assert.equal(oidc.token_endpoint, "https://api.infiniteflight.com/auth/v2/connect/token")
assert.equal(oidc.jwks_uri, "https://api.infiniteflight.com/auth/.well-known/jwks")
assert.deepEqual(oidc.id_token_signing_alg_values_supported, ["RS256"])
console.log("if-login: ok")
