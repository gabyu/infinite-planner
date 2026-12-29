import { copy } from "@/lib/copy"

// What to greet a signed-in pilot by. A Discord identity's display name wins (what the dashboard showed before
// there was a second provider); otherwise the public name on the profile. Never user_metadata, which holds
// whichever provider signed in last.
type Identity = { provider: string; identity_data?: Record<string, any> | null }

export function greetingName(identities: Identity[] | undefined, profileName: string | null): string | null {
  const discord = identities?.find((identity) => identity.provider === "discord")?.identity_data
  return discord?.custom_claims?.global_name ?? discord?.full_name ?? profileName
}

// The name an account gets before its pilot chooses one (see sync_oauth_profile in the migrations).
export const isDefaultPublicName = (name: string) => /^Pilot [0-9a-f]{6}$/i.test(name)

// What an Infinite Flight pilot may call themselves. Invisible and direction-changing characters are refused, as are
// names that pass for the site's staff or for another account's default name.
export function checkPublicName(value: unknown): { name: string } | { error: string } {
  if (typeof value !== "string" || /\p{C}/u.test(value)) return { error: copy.auth.nameCharacters }
  const name = value.normalize("NFKC").replace(/\s+/g, " ").trim()
  const length = [...name].length
  if (length < 2 || length > 32) return { error: copy.auth.nameLength }
  if (/\b(admin|administrator|moderator)\b|infinite planner/i.test(name) || isDefaultPublicName(name)) {
    return { error: copy.auth.nameReserved }
  }
  return { name }
}
