// Run with `pnpm test:if-login`. Plain asserts: the project has no test runner.
import assert from "node:assert/strict"
import { parseProvider, supabaseProviderId } from "@/lib/auth/providers"
import { userinfoFromToken } from "@/lib/auth/if-userinfo"
import { ifOpenIdConfiguration as oidc } from "@/lib/auth/if-discovery"

const jwt = (claims: object) => `h.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.s`
const base = { iss: "https://auth.infiniteflight.com/", aud: "public-api-v3", exp: 2000, sub: "u-1" }

assert.deepEqual(userinfoFromToken(jwt({ ...base, name: "Ana", picture: "https://x/a.png" }), 1000), {
  sub: "u-1",
  name: "Ana",
  picture: "https://x/a.png",
})
assert.deepEqual(userinfoFromToken(jwt(base), 1000), { sub: "u-1" })
assert.deepEqual(userinfoFromToken(jwt({ ...base, aud: ["other", "public-api-v3"] }), 1000), { sub: "u-1" })
for (const bad of [{ iss: "https://evil/" }, { aud: "other" }, { exp: 999 }, { sub: "" }, { sub: 5 }])
  assert.equal(userinfoFromToken(jwt({ ...base, ...bad }), 1000), null, JSON.stringify(bad))
for (const bad of ["", "abc", "a.b", "a.!!!.c"]) assert.equal(userinfoFromToken(bad, 1000), null, bad)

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
