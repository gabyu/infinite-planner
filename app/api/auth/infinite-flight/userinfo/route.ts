import { NextResponse } from "next/server"
import { matchesIssuerAndAudience, tokenClaims, userinfoFromToken } from "@/lib/auth/if-userinfo"

// The userinfo URL of the `custom:infinite-flight` provider in Supabase. See lib/auth/if-userinfo.ts.
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1] ?? ""

  // STAGING PROBE, removed once the first real sign-in has been read: claim names only, never values.
  const claims = tokenClaims(token)
  if (claims) console.log("IF userinfo probe:", Object.keys(claims).join(","), matchesIssuerAndAudience(claims))

  const userinfo = userinfoFromToken(token, Math.floor(Date.now() / 1000))
  const headers = { "Cache-Control": "private, no-store" }
  return userinfo
    ? NextResponse.json(userinfo, { headers })
    : NextResponse.json({ error: "invalid_token" }, { status: 401, headers })
}
