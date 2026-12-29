// Infinite Flight publishes no userinfo endpoint, so ours reads the pilot's identity out of the access token.
// The signature is NOT checked: Infinite Flight publishes no key set. That is acceptable only because the result
// goes back to whoever sent the token and grants nothing here; Supabase calls us with a token it has just received
// from Infinite Flight's token endpoint itself. Never use this to authenticate a request.

const ISSUER = "https://auth.infiniteflight.com/"
const AUDIENCE = "public-api-v3"

export function tokenClaims(token: string): Record<string, unknown> | null {
  const parts = token.split(".")
  if (parts.length !== 3) return null
  try {
    const bytes = Uint8Array.from(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))
    const claims = JSON.parse(new TextDecoder().decode(bytes))
    return claims && typeof claims === "object" && !Array.isArray(claims) ? claims : null
  } catch {
    return null
  }
}

export function matchesIssuerAndAudience(claims: Record<string, unknown>) {
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud]
  return { issuer: claims.iss === ISSUER, audience: audiences.includes(AUDIENCE) }
}

const firstString = (...values: unknown[]) => values.find((v): v is string => typeof v === "string" && v !== "")

export function userinfoFromToken(token: string, nowSeconds: number) {
  const claims = tokenClaims(token)
  if (!claims) return null
  const match = matchesIssuerAndAudience(claims)
  if (!match.issuer || !match.audience) return null
  if (typeof claims.exp !== "number" || claims.exp <= nowSeconds) return null
  const sub = firstString(claims.sub)
  if (!sub) return null

  const name = firstString(claims.name, claims.preferred_username, claims.discourse_username)
  const picture = [claims.picture, claims.avatar_url].find(
    (v): v is string => typeof v === "string" && v.startsWith("https://"),
  )
  return { sub, ...(name && { name }), ...(picture && { picture }) }
}
