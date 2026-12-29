// Run with `pnpm test:if-login`. Plain asserts: the project has no test runner.
import assert from "node:assert/strict"
import { parseProvider, signInPagePath, supabaseProviderId } from "@/lib/auth/providers"
import { greetingName } from "@/lib/auth/names"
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
assert.equal(signInPagePath("/explore?x=1"), "/signin?next=%2Fexplore%3Fx%3D1")
for (const bad of ["https://evil.test", "//evil.test", "/\\evil.test", null])
  assert.ok(!signInPagePath(bad).includes("evil"), String(bad))

// The greeting keeps a Discord pilot's display name even after they use the Infinite Flight button.
const discord = { provider: "discord", identity_data: { custom_claims: { global_name: "Ana B" }, full_name: "ana_b" } }
const flight = { provider: "custom:infinite-flight", identity_data: { name: "IFAna" } }
assert.equal(greetingName([flight, discord], "ana_b"), "Ana B")
assert.equal(greetingName([flight], "IFAna"), "IFAna")
assert.equal(greetingName([{ provider: "discord", identity_data: {} }], "ana_b"), "ana_b")
assert.equal(greetingName(undefined, null), null)
console.log("if-login: ok")
