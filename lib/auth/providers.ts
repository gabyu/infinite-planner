import type { Provider } from "@supabase/supabase-js"
import { safeNextPath } from "@/lib/safe-redirect"

// The sign-in providers the site offers, and the names Supabase knows them by.
export type ProviderKey = "discord" | "infinite-flight"

// supabase-js 2.57 doesn't list custom providers in its Provider type; Supabase Auth accepts them.
export function supabaseProviderId(key: ProviderKey): Provider {
  return key === "discord" ? "discord" : ("custom:infinite-flight" as Provider)
}

// Anything unknown, or Infinite Flight while its flag is off, means Discord (the behaviour before there was a choice).
export function parseProvider(
  value: string | null,
  infiniteFlightEnabled = process.env.NEXT_PUBLIC_IF_LOGIN_ENABLED === "true",
): ProviderKey {
  return value === "infinite-flight" && infiniteFlightEnabled ? "infinite-flight" : "discord"
}

// The page with both buttons, for the places that can only redirect.
export function signInPagePath(next: string | null) {
  return `/signin?next=${encodeURIComponent(safeNextPath(next))}`
}
