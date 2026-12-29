// What to greet a signed-in pilot by. A Discord identity's display name wins (what the dashboard showed before
// there was a second provider); otherwise the public name on the profile. Never user_metadata, which holds
// whichever provider signed in last.
type Identity = { provider: string; identity_data?: Record<string, any> | null }

export function greetingName(identities: Identity[] | undefined, profileName: string | null): string | null {
  const discord = identities?.find((identity) => identity.provider === "discord")?.identity_data
  return discord?.custom_claims?.global_name ?? discord?.full_name ?? profileName
}
