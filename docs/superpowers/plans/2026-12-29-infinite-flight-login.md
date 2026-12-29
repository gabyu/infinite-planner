# Continue with Infinite Flight Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sign in with Discord or Infinite Flight, with both attachable to one account.

**Architecture:** Infinite Flight is a Supabase custom OAuth2 provider (`custom:infinite-flight`). Our endpoint stands in for the userinfo URL Infinite Flight lacks. A database trigger gives every OAuth account a profile, and linking uses Supabase `linkIdentity`.

**Tech Stack:** Next.js 14 App Router, TypeScript, Supabase Auth (`@supabase/ssr` 0.7.0, `supabase-js` 2.57.4), Postgres. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-29-infinite-flight-login-design.md`

## Global Constraints

- Branch `feat/infinite-flight-login`, merged into `staging` first. No push, deploy, migration or dashboard change without Gab's go-ahead. Never force-push.
- Provider id `custom:infinite-flight`, scopes `openid profile`, email optional, PKCE on. No `offline_access`.
- Flag `NEXT_PUBLIC_IF_LOGIN_ENABLED=true`. With it unset, sign-in behaves exactly as today.
- Secrets (client secret, service-role key) never in the repo, logs or `NEXT_PUBLIC_` variables. Tokens are never logged.
- Row Level Security stays on. No new dependencies.
- New strings go in `lib/copy.ts` under `copy.auth`, each line ending `// PROVISIONAL`, and are listed in `copy-review-infinite-flight.md` for Gab.
- Follow DESIGN.md and design-system.md; search `npx -y modern-web-guidance@latest` before writing UI (dialog, account menu).
- Tests are plain `node:assert` scripts run through esbuild, like `scripts/test-plan-save.ts`.

## Review Focus

1. A token with a user id but no name or picture: the pilot still gets an account named `Pilot xxxxxx` (Tasks 1, 3).
2. A hostile `next` on `/signin` or `/auth/signin`: stays on this site (Task 4).
3. A Discord pilot signs in with the Infinite Flight button: name and avatar do not change (Task 3).
4. "I already use Discord" pressed twice, or from a second tab: a plain message, no crash (Task 5).
5. Flag off and `?provider=infinite-flight`: Discord sign-in, as today (Task 1).

---

### Task 1: Provider list, userinfo endpoint, redirect sign-in

**Files:**
- Create: `lib/auth/providers.ts`, `lib/auth/if-userinfo.ts`, `app/api/auth/infinite-flight/userinfo/route.ts`, `scripts/test-if-login.ts`
- Modify: `app/auth/signin/route.ts`, `package.json` (script `test:if-login`, same form as `test:plan-save`)

**Interfaces (produces):**
- `type ProviderKey = "discord" | "infinite-flight"`
- `supabaseProviderId(key: ProviderKey): "discord" | "custom:infinite-flight"`
- `parseProvider(value: string | null, infiniteFlightEnabled = process.env.NEXT_PUBLIC_IF_LOGIN_ENABLED === "true"): ProviderKey`
- `userinfoFromToken(token: string, nowSeconds: number): { sub: string; name?: string; picture?: string } | null`

- [ ] **Step 1: Write the failing test** (`scripts/test-if-login.ts`)

```ts
import assert from "node:assert/strict"
import { parseProvider, supabaseProviderId } from "@/lib/auth/providers"
import { userinfoFromToken } from "@/lib/auth/if-userinfo"

const jwt = (claims: object) => `h.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.s`
const base = { iss: "https://auth.infiniteflight.com/", aud: "public-api-v3", exp: 2000, sub: "u-1" }

assert.deepEqual(userinfoFromToken(jwt({ ...base, name: "Ana", picture: "https://x/a.png" }), 1000),
  { sub: "u-1", name: "Ana", picture: "https://x/a.png" })
assert.deepEqual(userinfoFromToken(jwt(base), 1000), { sub: "u-1" })
assert.deepEqual(userinfoFromToken(jwt({ ...base, aud: ["other", "public-api-v3"] }), 1000), { sub: "u-1" })
for (const bad of [{ iss: "https://evil/" }, { aud: "other" }, { exp: 999 }, { sub: "" }, { sub: 5 }])
  assert.equal(userinfoFromToken(jwt({ ...base, ...bad }), 1000), null)
for (const bad of ["", "abc", "a.b", "a.!!!.c"]) assert.equal(userinfoFromToken(bad, 1000), null)

assert.equal(parseProvider("infinite-flight", true), "infinite-flight")
assert.equal(parseProvider("infinite-flight", false), "discord")
assert.equal(parseProvider("apple", true), "discord")
assert.equal(parseProvider(null, true), "discord")
assert.equal(supabaseProviderId("infinite-flight"), "custom:infinite-flight")
console.log("if-login: ok")
```

- [ ] **Step 2:** `pnpm test:if-login`. Expected: FAIL, modules not found.
- [ ] **Step 3: Implement** the two libraries. The name claim is the first non-empty string of `name`, `preferred_username`, `discourse_username`; the picture is the first https string of `picture`, `avatar_url`. No signature check (spec, "Userinfo endpoint"; say so in a comment).
- [ ] **Step 4: Route** `GET`: Bearer token -> `userinfoFromToken` -> 200 JSON, else 401 `{ error: "invalid_token" }`; `Cache-Control: private, no-store`. For the probe only, log `Object.keys(claims)` and whether issuer and audience matched; never values.
- [ ] **Step 5: `/auth/signin`** reads `provider` through `parseProvider` and passes `supabaseProviderId` to `signInWithOAuth`.
- [ ] **Step 6:** `pnpm test:if-login && pnpm lint && pnpm build`. Expected: all pass.
- [ ] **Step 7: Commit** `feat: Infinite Flight userinfo endpoint and provider choice`.

### Task 2: Staging probe (gate, with Gab)

**Files:** Modify after the result: the userinfo route and `lib/auth/if-userinfo.ts`, the spec ("Step 0" results).

Every step here needs Gab's go-ahead. Staging URL and Supabase ref are in `STAGING.local.md`.

- [ ] **Step 1:** Gab creates a confidential client at https://infiniteflight.com/account/api-keys, redirect `https://<staging-ref>.supabase.co/auth/v1/callback`.
- [ ] **Step 2:** Merge the branch into `staging`, push, set `NEXT_PUBLIC_IF_LOGIN_ENABLED=true` for staging on Vercel, redeploy.
- [ ] **Step 3:** In staging Supabase, add the OAuth2 provider (Global Constraints values; authorize and token URLs from the spec; userinfo URL `<staging URL>/api/auth/infinite-flight/userinfo`) and enable manual linking. Gab enters the secret. Check: `curl -i <staging URL>/api/auth/infinite-flight/userinfo` answers 401 JSON, not a Vercel protection page.
- [ ] **Step 4:** Gab opens `<staging URL>/auth/signin?provider=infinite-flight` and signs in once.
- [ ] **Step 5:** Record: did it complete; the claim names logged; issuer and audience match; the keys Supabase stored (`SELECT jsonb_object_keys(identity_data) FROM auth.identities WHERE provider = 'custom:infinite-flight';`).

**Gate:** no `sub`, or the sign-in cannot complete for this client, means stop and return to the design. Otherwise adjust the claim lists and their tests, remove the probe logging, commit.

### Task 3: A profile for every OAuth account

**Files:**
- Create: `supabase/migrations/20261229000000_oauth_profiles.sql`, `scripts/sql/check-oauth-profiles.sql`
- Modify: `database-schema.md`

**Interfaces (produces):** `public.sync_oauth_profile(p_user_id UUID) RETURNS VOID`, `SECURITY DEFINER SET search_path = ''`, execute revoked from `PUBLIC, anon, authenticated`. `profiles.discord_username` / `avatar_url` are the public name and avatar.

- [ ] **Step 1: Write the check** (read-only; each query must return 0 rows)

```sql
-- OAuth accounts without a named profile
SELECT u.id FROM auth.users u JOIN auth.identities i ON i.user_id = u.id
LEFT JOIN public.profiles p ON p.id = u.id
WHERE i.provider IN ('discord', 'custom:infinite-flight') AND p.discord_username IS NULL;
-- Discord accounts whose public name is not their Discord identity's
SELECT p.id FROM public.profiles p JOIN auth.identities i ON i.user_id = p.id AND i.provider = 'discord'
WHERE p.discord_username IS DISTINCT FROM LEFT(COALESCE(i.identity_data ->> 'user_name', i.identity_data ->> 'full_name',
  i.identity_data -> 'custom_claims' ->> 'global_name', i.identity_data ->> 'name'), 100);
```

- [ ] **Step 2:** Run it on staging before the migration. Expected: the first query returns the probe account.
- [ ] **Step 3: Write the migration.** `sync_oauth_profile` reads `auth.identities` only: the Discord identity wins (same name order as above, `avatar_url`); else the Infinite Flight identity (name `name`, `full_name`, `preferred_username`; avatar `picture`, `avatar_url`; key names per Task 2); else do nothing. Empty Infinite Flight name -> `'Pilot ' || left(replace(p_user_id::text, '-', ''), 6)`. Upsert touches only those two columns. Errors become `RAISE WARNING`, as today. Call it from a new trigger `AFTER INSERT OR UPDATE OF identity_data ON auth.identities` and from the two existing `auth.users` triggers. Drop `handle_discord_user`, backfill every account with either identity, and write the rollback comment (restore `20261006000000` and `20261006000100`).
- [ ] **Step 4:** With Gab's go-ahead, apply to staging and rerun the check. Expected: 0 rows from both. ASSUMPTION to confirm here: Supabase lets a migration add a trigger on `auth.identities`.
- [ ] **Step 5: Commit** `feat: profiles for Infinite Flight accounts`.

### Task 4: Both buttons everywhere

**Files:**
- Create: `components/auth/provider-buttons.tsx`, `app/signin/page.tsx`
- Modify: `hooks/use-auth-user.ts`, `components/auth/user-menu.tsx`, `components/dashboard/sign-in-prompt.tsx`, `components/plans/plan-actions.tsx`, `app/auth/signin/route.ts`, `lib/copy.ts`, `lib/auth/providers.ts`, `app/(planner)/dashboard/page.tsx`, `app/(planner)/review/page.tsx`

**Interfaces:**
- Consumes: Task 1.
- Produces: `signInWith(provider: ProviderKey, next?: string): Promise<void>` (replaces `signInWithDiscord` and `signInWithDiscordTo`; default `loginDestination()`); `<ProviderButtons next?: string />` (Discord first; Infinite Flight only with the flag; lucide `Infinity` icon); `signInPagePath(next: string | null): string`.

- [ ] **Step 1: Failing test**, appended to `scripts/test-if-login.ts`

```ts
assert.equal(signInPagePath("/explore?x=1"), "/signin?next=%2Fexplore%3Fx%3D1")
for (const bad of ["https://evil.test", "//evil.test", null])
  assert.ok(!signInPagePath(bad).includes("evil"))
```

- [ ] **Step 2:** `pnpm test:if-login`. Expected: FAIL.
- [ ] **Step 3:** Implement `signInPagePath` with `safeNextPath` from `lib/safe-redirect`. `/auth/signin` with no `provider` and the flag on redirects there; flag off keeps today's redirect to Discord. `/signin` is `noindex`, uses `safeNextPath`, renders `ProviderButtons`.
- [ ] **Step 4:** `ProviderButtons` in the sign-in prompt and plan actions (keeping `?intent=`). Header "Sign in": flag on opens a `components/ui/dialog` with them; flag off signs in with Discord directly.
- [ ] **Step 5:** Name and avatar in the header, dashboard and review come from the `profiles` row (`discord_username, avatar_url`), not `user_metadata`; remove both `displayNameOf`. Admins without a profile name still fall back to their email.
- [ ] **Step 6:** `pnpm test:if-login && pnpm lint && pnpm build`. In the browser, flag on and off: every sign-in point, both themes, mobile width.
- [ ] **Step 7: Commit** `feat: offer Infinite Flight wherever Discord sign-in is offered`.

### Task 5: Connect both, and discard an empty duplicate

**Files:**
- Create: `lib/auth/duplicate-account.ts`, `app/api/account/discard-duplicate/route.ts`, `components/auth/already-discord-notice.tsx`
- Modify: `hooks/use-auth-user.ts`, `components/auth/user-menu.tsx`, `app/auth/callback/route.ts`, `app/(planner)/dashboard/page.tsx`, `lib/copy.ts`

**Interfaces:**
- `canDiscard(a: { providers: string[]; role: string | null; plans: number; likes: number }): boolean`
- `connectProvider(provider: ProviderKey, next?: string): Promise<void>` (`linkIdentity`, redirect to `/auth/callback`)
- `GET /api/account/discard-duplicate` -> `{ eligible: boolean }`; `POST` -> `{ ok: true }` or 409 `{ error }`

- [ ] **Step 1: Failing test**

```ts
const fresh = { providers: ["custom:infinite-flight"], role: "user", plans: 0, likes: 0 }
assert.equal(canDiscard(fresh), true)
for (const change of [{ plans: 1 }, { likes: 1 }, { role: "admin" }, { role: "contributor" }, { role: null },
  { providers: ["discord"] }, { providers: ["custom:infinite-flight", "discord"] }, { providers: [] }])
  assert.equal(canDiscard({ ...fresh, ...change }), false)
```

- [ ] **Step 2:** `pnpm test:if-login`. Expected: FAIL.
- [ ] **Step 3:** Implement `canDiscard`, then the route: `requireUser` (same-origin and session), identities from `getServiceRoleSupabase().auth.admin.getUserById(user.id)`, counts of the caller's `flight_plans` (any status) and `plan_likes`, `deleteUser(user.id)` only if `canDiscard`. A failed lookup or count is never treated as zero. The id comes only from the session.
- [ ] **Step 4:** Notice "Already signed up with Discord?", shown once per account (`localStorage` key `ip.duplicate-notice.<userId>`) and as a menu item while eligible. Action: POST, sign out locally, `signInWith("discord", "/dashboard?connect=infinite-flight")`; on 401 or 409 show the message and stay.
- [ ] **Step 5:** Account menu **Connect Infinite Flight** / **Connect Discord** when that identity is missing (flag on). The dashboard shows the Connect prompt for `?connect=infinite-flight`.
- [ ] **Step 6:** Callback: `error_code=identity_already_exists` -> the `copy.auth` message: if the other account is new, sign in with it and choose "I already use Discord"; otherwise contact support.
- [ ] **Step 7:** `pnpm test:if-login && pnpm lint && pnpm build`. Expected: pass.
- [ ] **Step 8: Commit** `feat: connect Discord and Infinite Flight to one account`.

### Task 6: Wording, docs, staging check

**Files:** `copy-review-infinite-flight.md` (create); `app/privacy/page.tsx`, `app/cookies/page.tsx`, `app/faq/page.tsx`, `components/faq-selector.tsx`, `app/llms.txt/route.ts`, `components/visibility-switch.tsx`, `components/share-dialog.tsx`, `components/flight-plan-editor.tsx`, `middleware.ts`, `app/api/plans/[id]/visibility/route.ts`, `app/(planner)/pilots/[publicId]/page.tsx`, admin pages and `components/admin/` headings, `README.md`, `CHANGELOG.md`, `RESTORE.md`, `CLAUDE.md` (Status).

- [ ] **Step 1:** `grep -rniI "discord" app components lib middleware.ts`. Make member-facing wording provider-neutral (for example "your name and avatar", "Sign in to use the library."). Keep it where it means the Discord server or a real Discord identity.
- [ ] **Step 2:** Privacy and cookies state what Infinite Flight sign-in receives (account id, name, picture; no email, per Task 2).
- [ ] **Step 3:** List every changed string, before and after, in the copy review. RESTORE.md gets the client, provider settings, manual linking and the flag.
- [ ] **Step 4:** `pnpm test:if-login && pnpm lint && pnpm check:seo && pnpm build`, then commit `docs: Infinite Flight sign-in wording and setup`.
- [ ] **Step 5:** With Gab's go-ahead, deploy to staging and run the spec's "Testing" list, plus Review Focus 3 and 4. Report each result.

**Production (separate go-ahead, after Gab's approval of the copy):** ask Infinite Flight the spec's three questions with the production client's review request; after approval apply the migration, add the provider and manual linking, merge to `main`, set the flag.
