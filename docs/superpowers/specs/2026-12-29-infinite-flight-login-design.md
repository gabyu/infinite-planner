# Continue with Infinite Flight: design

Date: 2026-12-29. Status: approved; provider revised after the staging probe (approved by Gab).

## Intent
Offer Infinite Flight sign-in as an alternative to Discord. Both stay; neither replaces the other. A pilot can
use either one, and can attach both to a single account.

## Goals
- Sign in with Discord or with Infinite Flight from every place that offers sign-in today.
- A pilot who signed up with Discord can connect Infinite Flight and keep the same plans, likes and role.
- An Infinite Flight-only pilot can do everything a Discord pilot can: save, publish, like, share.

## Non-goals
- Apple or Google sign-in (they appear in the reference screenshot only).
- Reading a pilot's flights, grade or organisation from the new login.
- Merging two accounts that both hold data.
- A disconnect button (an admin can unlink in Supabase).

## Anti-goals
- A Discord pilot's public name or avatar changing because they used the Infinite Flight button.
- A pilot losing plans, or silently ending up with two accounts and no way back.

## Constraints and facts
- Infinite Flight: OAuth2 authorization code with PKCE (S256). Docs:
  https://infiniteflight.com/guide/developer-reference/live-api-v3/oauth
  - Authorize: `https://api.infiniteflight.com/auth/v2/connect/authorize`
  - Token: `https://api.infiniteflight.com/auth/v2/connect/token`
  - No documented userinfo endpoint, discovery document or JWKS. No email.
  - Up to 2 clients per user. Before approval: the owner and 5 invited test users only.
- Infinite Flight data rules: the user-to-account link may be kept; other API user data is to be discarded
  within 1 hour.
- Supabase custom providers need a userinfo URL, accept `email_optional`, and use PKCE by default.
  https://supabase.com/docs/guides/auth/custom-oauth-providers
- Manual identity linking is a Supabase beta and must be switched on per project.
- Row Level Security stays on. Migrations go to staging first, production just before release.

## Approaches
- **A. Supabase custom provider plus a userinfo endpoint of ours (chosen by Gab).** Supabase owns sessions
  and linking; we write little security code. Linking is beta.
- **B. Our own OAuth routes, minting Supabase sessions.** Full control, but more security-sensitive code, made-up
  email addresses and our own linking table. Rejected.

## Step 0: staging probe (before anything else is built)
The login rests on assumptions that only a real sign-in can settle:
- ASSUMPTION: the access token or ID token is a JWT carrying a stable user id (`sub`), and usually a name and
  picture. Infinite Flight's demo app reads them this way; the docs do not promise it.
- ASSUMPTION: a confidential client works in test mode, before approval. The docs are unclear.
- ASSUMPTION: the token endpoint accepts the client authentication Supabase sends.

Gab creates a confidential client with redirect `https://<staging-project-ref>.supabase.co/auth/v1/callback`
and adds provider `custom:infinite-flight` in staging Supabase (scopes `openid profile`, email optional). We
deploy the userinfo endpoint to staging, logging claim **names** only, never tokens or values. One sign-in.
If there is no stable user id, stop and redesign.

## Design

### Provider (revised after Step 0)
`custom:infinite-flight` is an **OpenID Connect** provider: issuer `https://auth.infiniteflight.com/`, discovery URL
`<site>/api/auth/infinite-flight/openid-configuration`, scopes `openid profile`, email optional. Supabase verifies
the signed ID token. We serve the discovery document because Infinite Flight's own lists the endpoints without
their `/auth` prefix. No userinfo endpoint and no token handling of our own. No `offline_access`.

**Step 0 results (2026-12-29, staging).** A confidential client signs in before approval. The access token has
`sub` but no name or picture. The ID token has `sub`, `name`, `preferred_username`, `picture`; no email.

### Sign-in places
- Every current Discord sign-in point offers both: header, sign-in prompts (dashboard, review, pilot pages),
  plan actions (keeping the like / download intent), the editor's messages.
- The header's "Sign in" opens a small dialog with the two buttons, Discord first.
- `/auth/signin` takes `provider=`; without one it shows a page with both buttons, keeping `next`
  (used by the members-only library redirect).
- The Infinite Flight button shows only when `NEXT_PUBLIC_IF_LOGIN_ENABLED=true`, so the code can ship while
  approval is pending.

### Profiles
- Infinite Flight sign-ups get a `profiles` row (today only Discord does, and `flight_plans` requires one).
- `profiles.discord_username` becomes, in practice, the public display name. The column is not renamed, to
  leave the existing SQL functions alone; a comment and `database-schema.md` say so.
- If the account has a Discord identity, name and avatar come from that identity
  (`auth.identities.identity_data`), never from `user_metadata`, which the latest sign-in can overwrite.
- Otherwise: the Infinite Flight name, else `Pilot` plus 6 characters of the account id.
- The header, dashboard and review greeting read the profile, not `user_metadata`.
- Wording that says "Discord name" or "Link your Discord account to publish" becomes provider-neutral.

### Connecting both
- Account menu: **Connect Infinite Flight** (or **Connect Discord**) when that identity is missing, using
  `linkIdentity`.
- A new Infinite Flight account sees once: "Already signed up with Discord?" The action deletes this account,
  signs out, starts Discord sign-in, then offers Connect Infinite Flight. The server deletes only if the
  account is Infinite Flight-only, has no plans and no likes, and is the caller's own. The same action stays in
  the account menu while those conditions hold.
- Connecting an Infinite Flight identity that already belongs to another account with data shows a plain
  message with a route to support. No automatic merge.

### Errors
Cancelled or failed sign-in uses the existing `auth_error` notice. An unapproved client or a non-invited tester
is expected to land there too.

### Text and docs
New strings go in `lib/copy.ts` marked PROVISIONAL for Gab's approval. Privacy, cookies, FAQ, `llms.txt`,
README, CHANGELOG, `database-schema.md` and RESTORE.md (provider setup, client names, the flag) are updated in
the same change.

## Testing
- Unit tests for the discovery document and the provider choice.
- On staging: Discord sign-in unchanged; new Infinite Flight account saves and publishes; Discord account
  connects Infinite Flight and both buttons open it, with name and avatar unchanged; the "already signed up"
  path; refusal to delete an account with data.

## Release
Production needs its own client (redirect to the production project), submitted to Infinite Flight for review,
the migration, the provider and manual linking enabled. The flag goes on only after approval. Every push,
deploy, migration and dashboard change waits for Gab's go-ahead.

## To ask Infinite Flight (with the review request)
- May we keep a pilot's name and picture link as their account profile, given the 1-hour rule?
- Is there a supported way to identify the signed-in user?
- Is "Continue with Infinite Flight" acceptable wording, and may we use their logo?

## Left to the builder
Component layout within DESIGN.md, the migration's SQL, and file organisation.

## Revision 2026-12-29: keep only the link (approved by Gab)
Infinite Flight's [API Usage and Data Rules](https://infiniteflight.com/guide/developer-reference/api-rules/usage-and-data-rules)
allow keeping IDs, tokens, the user-to-account link, settings and what users type themselves; not other API data. They
do not confirm designs by email. So the provider asks for `openid` only, an Infinite Flight-only account starts as
`Pilot xxxxxx` with no avatar, and its pilot types a public name. This replaces the earlier rules for names and the
questions about storing them. Migration `20261229000100_oauth_profiles_link_only.sql`.
ASSUMPTION: with `openid` alone the ID token carries no name or picture; to be checked on staging.
