# Copy review: Continue with Infinite Flight

**Waiting for Gab's approval.** New strings are in `lib/copy.ts` (`copy.auth`, marked PROVISIONAL, which blocks a production build until approved). The other changes are edits to existing text.

Also to decide: `LEGAL_LAST_UPDATED` in `lib/legal.ts` (the privacy and cookie pages changed) should be set to the release date.

## New strings

| Key | Text |
|---|---|
| `copy.auth.signIn` | Sign in |
| `copy.auth.signInTitle` | Sign in to Infinite Planner |
| `copy.auth.withDiscord` | Continue with Discord |
| `copy.auth.withInfiniteFlight` | Continue with Infinite Flight |
| `copy.auth.connectDiscord` | Connect Discord |
| `copy.auth.connectInfiniteFlight` | Connect Infinite Flight |
| `copy.auth.connectPrompt` | Connect Infinite Flight, so both buttons open this account. |
| `copy.auth.connectFailed` | Couldn't start the connection. Please try again. |
| `copy.auth.alreadyDiscord` | I already use Discord |
| `copy.auth.alreadyDiscordTitle` | Already signed up with Discord? |
| `copy.auth.alreadyDiscordBody` | This is a new, empty account. We can remove it and sign you in with Discord, then connect Infinite Flight to the account you already have. |
| `copy.auth.alreadyDiscordConfirm` | Remove it and continue with Discord |
| `copy.auth.keepAccount` | No, keep this account |
| `copy.auth.discardFailed` | Couldn't remove this account. Sign out, sign in again and retry. |
| `copy.auth.identityTaken` | That login already belongs to another account. If that account is new and empty, sign in with it and choose “I already use Discord”. Otherwise, contact us. |
| `copy.auth.nameLabel` | Your public name |
| `copy.auth.nameHint` | 2 to 32 characters. Shown as the author of the flight plans you publish. |
| `copy.auth.nameSave` | Save name |
| `copy.auth.nameSaved` | Name saved. |
| `copy.auth.nameLength` | Use 2 to 32 characters. |
| `copy.auth.nameCharacters` | Use letters, numbers, spaces and punctuation only. |
| `copy.auth.nameReserved` | That name is reserved. Choose another. |
| `copy.auth.nameTaken` | Someone already uses that name. Choose another. |
| `copy.auth.nameFailed` | Couldn't save your name. Please try again. |

## Changed text

| File | Before | After |
|---|---|---|
| `app/privacy/page.tsx` | If you sign in with Discord (a feature we're currently rolling out), we store your Discord username and avatar to | If you sign in with Discord or Infinite Flight, we store your public name and avatar to |
| `app/privacy/page.tsx` | <h2>3. Information we collect when you sign in with Discord</h2> | <h2>3. Information we collect when you sign in</h2> |
| `app/privacy/page.tsx` | The Service offers optional sign-in through Discord. If you choose to sign in, Discord provides us with your Discord username, avatar, and email address. We use your username and avatar to identify and display your account. Your email address is held by our authentication provider only to operate sign-in, and we do not use it to contact you. | The Service offers optional sign-in through Discord or Infinite Flight. If you sign in with Discord, Discord provides us with your Discord username, avatar, and email address. If you sign in with Infinite Flight, we receive and keep only your Infinite Flight account identifier: no name, picture or email address. You choose the public name of such an account yourself. We use your public name and avatar to identify and display your account. If you connect both to one account, your Discord name and avatar are the ones shown. An email address is held by our authentication provider only to operate sign-in, and we do not use it to contact you. |
| `app/privacy/page.tsx` | We never receive or store your Discord password. | We never receive or store your Discord or Infinite Flight password. |
| `app/privacy/page.tsx` | username, avatar, email address or any other information that identifies you. | name, avatar, email address or any other information that identifies you. |
| `app/privacy/page.tsx` | Your Discord username is the name by which | Your public name is the name by which |
| `app/privacy/page.tsx` | your Discord username and avatar are displayed with it | your public name and avatar are displayed with it |
| `app/privacy/page.tsx` | which shows your Discord username and avatar, the month you | which shows your public name and avatar, the month you |
| `app/privacy/page.tsx` | with Discord, in order to keep you signed in. | with Discord or Infinite Flight, in order to keep you signed in. |
| `app/privacy/page.tsx` | <strong>Discord account data:</strong> | <strong>Account data from Discord or Infinite Flight:</strong> |
| `app/privacy/page.tsx` | <strong>Display of your Discord name and avatar on public flight plans:</strong> | <strong>Display of your public name and avatar on public flight plans:</strong> |
| `app/privacy/page.tsx` | sees your Discord name and | sees your public name and |
| `app/privacy/page.tsx` | </a> . </li> | </a> . </li> <li> <strong>Infinite Flight</strong>, which handles authentication if you sign in with it. </li> |
| `app/privacy/page.tsx` | Discord account data is kept until you delete your account. | Account data is kept until you delete your account. |
| `app/privacy/page.tsx` | apply principally to Discord account data. | apply principally to account data. |
| `app/cookies/page.tsx` | If you choose to sign in with Discord, we set | If you choose to sign in with Discord or Infinite Flight, we set |
| `app/cookies/page.tsx` | Signing in shares your Discord username, avatar, and email address with us through our authentication provider, Supabase. We use your username and avatar to display your account, and we do not use your email address for any other purpose or to contact you. | Signing in with Discord shares your Discord username, avatar, and email address with us through our authentication provider, Supabase. Signing in with Infinite Flight shares only your account identifier. We use your public name and avatar to display your account, and we do not use your email address for any other purpose or to contact you. |
| `components/faq-selector.tsx` | and your Discord name and avatar are shown with it. | and your name and avatar are shown with it. |
| `components/faq-selector.tsx` | Yes, once you are signed in with Discord. | Yes, once you are signed in. |
| `lib/faq.ts` | Yes, when signed in with Discord. | Yes, when signed in. |
| `lib/faq.ts` | Your plans are private until you make one public; a public plan is listed in Explore for signed-in users, with your Discord name and avatar. | Your plans are private until you make one public; a public plan is listed in Explore for signed-in users, with your name and avatar. |
| `app/llms.txt/route.ts` | Signing in with Discord is optional | Signing in with Discord or Infinite Flight is optional |
| `lib/seo.ts` | Signing in with Discord stores the Discord username and avatar. | Signing in stores a public name and avatar. |
| `components/visibility-switch.tsx` | your Discord name and avatar shown) | your name and avatar shown) |
| `components/visibility-switch.tsx` | with your Discord name and avatar as its author. | with your name and avatar as its author. |
| `components/share-dialog.tsx` | Your Discord username is shown on the link as its author. | Your name is shown on the link as its author. |
| `components/flight-plan-editor.tsx` | Sign in with Discord to open your drafts. | Sign in to open your drafts. |
| `components/flight-plan-editor.tsx` | Sign in with Discord (top right) first | Sign in (top right) first |
| `app/(planner)/pilots/[publicId]/page.tsx` | Sign in with Discord to see pilot profiles. | Sign in to see pilot profiles. |
| `app/(planner)/dashboard/page.tsx` | Your flight plans are tied to your Discord account. | Your flight plans are tied to your account. |
| `middleware.ts` | Sign in with Discord to use the library. | Sign in to use the library. |
| `middleware.ts` | for signed-in Discord members only | for signed-in members only |
| `middleware.ts` | to the Discord sign-in, and | to the sign-in, and |
| `app/api/plans/[id]/visibility/route.ts` | Link your Discord account to publish. | Sign in with Discord or Infinite Flight to publish. |
| `app/admin-dashboard/(protected)/users/page.tsx` | People who signed in with Discord, | People who signed in with Discord or Infinite Flight, |
| `components/admin/users-section.tsx` | Search by Discord name | Search by name |
| `components/admin/users-section.tsx` | Search users by Discord name | Search users by name |
| `components/admin/users-section.tsx` | "Discord user" | "User" |
| `components/admin/users-section.tsx` | No one has signed in with Discord yet. | No one has signed in yet. |
| `components/admin/contributor-search.tsx` | placeholder="Find a Discord member by name" | placeholder="Find a member by name" |
| `components/admin/contributor-search.tsx` | aria-label="Find a Discord member by name" | aria-label="Find a member by name" |
| `app/admin-dashboard/(protected)/contributors/page.tsx` | Discord members raised to publish | Members raised to publish |
| `app/admin-dashboard/(protected)/contributors/page.tsx` | <TableHead>Discord user</TableHead> | <TableHead>User</TableHead> |
| `content/terms.ts` | optional sign-in through Discord, which | optional sign-in through Discord or Infinite Flight, which |
| `content/terms.ts` | the security of your Discord account. Authentication is handled by Discord; we do not manage it and only receive confirmation of your sign-in from Discord. | the security of the Discord or Infinite Flight account you sign in with. Authentication is handled by that provider; we do not manage it and only receive confirmation of your sign-in from it. |
| `content/terms.ts` | Your Discord username is the name by which | Your public name (your Discord username, or else the name you choose) is the name by which |
| `content/terms.ts` | your Discord username and your avatar are shown with it. | that name and your avatar are shown with it. |
| `content/terms.ts` | your Discord username and avatar are displayed with it as its author | your public name and avatar are displayed with it as its author |
| `content/terms.ts` | requires signing in with Discord. | requires signing in. |
