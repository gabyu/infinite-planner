// Run with `pnpm test:if-login`. Plain asserts: the project has no test runner.
import assert from "node:assert/strict"
import { parseProvider, signInPagePath, supabaseProviderId } from "@/lib/auth/providers"
import { checkPublicName, greetingName, isDefaultPublicName, signInMethods } from "@/lib/auth/names"
import { canDiscard } from "@/lib/auth/duplicate-account"
import { safeNextPath } from "@/lib/safe-redirect"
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
// Only a brand-new, empty, Infinite Flight-only account may delete itself.
const fresh = { providers: ["custom:infinite-flight"], role: "user", blocked: false, plans: 0, likes: 0 }
assert.equal(canDiscard(fresh), true)
for (const change of [
  { plans: 1 },
  { blocked: true }, // deleting the account would lift the publishing block
  { blocked: null },
  { likes: 1 },
  { role: "admin" },
  { role: "contributor" },
  { role: null },
  { providers: ["discord"] },
  { providers: ["custom:infinite-flight", "discord"] },
  { providers: [] },
])
  assert.equal(canDiscard({ ...fresh, ...change }), false, JSON.stringify(change))
// The URL parser drops tabs and newlines, so "/<tab>/evil.test" would leave the site.
for (const bad of ["/\t/evil.test", "/\n/evil.test", "/\r//evil.test", "/a\\b"])
  assert.equal(safeNextPath(bad), "/", JSON.stringify(bad))
assert.equal(safeNextPath(["/a", "/b"] as unknown as string), "/")
assert.equal(safeNextPath("/explore?q=a%20b#top"), "/explore?q=a%20b#top")

// A failed sign-in bounced off a members-only page keeps its reason out of the destination.
assert.equal(signInPagePath("/explore?auth_error=Not+invited&x=1"), "/signin?next=%2Fexplore%3Fx%3D1&auth_error=Not%20invited")
assert.equal(signInPagePath("/explore?auth_error=1"), "/signin?next=%2Fexplore&auth_error=1")
// Infinite Flight's data rules: we may keep the account link, not the pilot's name or picture. So only ask who they are.
assert.deepEqual(oidc.scopes_supported, ["openid"])

// An Infinite Flight pilot types their own public name.
assert.deepEqual(checkPublicName("  Ana   B "), { name: "Ana B" })
assert.deepEqual(checkPublicName("张伟_7"), { name: "张伟_7" })
for (const bad of ["", " ", "A", "x".repeat(33), "Infinite Planner admin", "ADMIN", "Pilot 1a2b3c", "a\u202eb", "a\nb", "a\u200bb", 5, null])
  assert.ok("error" in checkPublicName(bad), JSON.stringify(bad))
assert.equal(isDefaultPublicName("Pilot 1a2b3c"), true)
assert.equal(isDefaultPublicName("Ana B"), false)

// The admin Users list says how each account can sign in, Discord first whatever the database's order.
assert.equal(signInMethods(["discord"]), "Discord")
assert.equal(signInMethods(["custom:infinite-flight"]), "Infinite Flight")
assert.equal(signInMethods(["custom:infinite-flight", "discord"]), "Discord · Infinite Flight")
// An admin's e-mail login is not one of the two, and the column is absent until the migration is applied.
assert.equal(signInMethods(["email", "discord"]), "Discord")
for (const none of [[], ["email"], null, undefined]) assert.equal(signInMethods(none), "—", JSON.stringify(none))
console.log("if-login: ok")
