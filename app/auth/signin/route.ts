import { NextResponse, type NextRequest } from "next/server"
import { getServerSupabase } from "@/lib/supabase/server"
import { safeNextPath } from "@/lib/safe-redirect"
import { parseProvider, signInPagePath, supabaseProviderId } from "@/lib/auth/providers"

// Server-side start of the sign-in (Discord, or `?provider=infinite-flight`), for the places that send a visitor to sign in with a redirect (the
// members-only library). Same flow as the header's button: the provider returns to /auth/callback.
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const next = safeNextPath(searchParams.get("next"))
  const forwardedHost = request.headers.get("x-forwarded-host")
  const base = process.env.NODE_ENV !== "development" && forwardedHost ? `https://${forwardedHost}` : origin

  // Two providers and none chosen: let the visitor pick.
  if (!searchParams.get("provider") && process.env.NEXT_PUBLIC_IF_LOGIN_ENABLED === "true") {
    return NextResponse.redirect(`${base}${signInPagePath(next)}`)
  }

  const supabase = getServerSupabase()
  if (supabase) {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: supabaseProviderId(parseProvider(searchParams.get("provider"))),
      options: { redirectTo: `${base}/auth/callback?next=${encodeURIComponent(next)}`, skipBrowserRedirect: true },
    })
    if (data?.url) {
      const redirect = NextResponse.redirect(data.url)
      redirect.headers.set("Cache-Control", "private, no-store")
      return redirect
    }
    if (error) console.error("Starting the sign-in failed:", error.message)
  }
  return NextResponse.redirect(`${base}/?auth_error=1`)
}
