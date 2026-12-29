// The sign-in providers the site offers, and the names Supabase knows them by.
export type ProviderKey = "discord" | "infinite-flight"

export function supabaseProviderId(key: ProviderKey): "discord" | "custom:infinite-flight" {
  return key === "discord" ? "discord" : "custom:infinite-flight"
}

// Anything unknown, or Infinite Flight while its flag is off, means Discord (the behaviour before there was a choice).
export function parseProvider(
  value: string | null,
  infiniteFlightEnabled = process.env.NEXT_PUBLIC_IF_LOGIN_ENABLED === "true",
): ProviderKey {
  return value === "infinite-flight" && infiniteFlightEnabled ? "infinite-flight" : "discord"
}
