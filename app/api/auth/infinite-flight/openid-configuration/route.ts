import { NextResponse } from "next/server"
import { ifOpenIdConfiguration } from "@/lib/auth/if-discovery"

// The discovery URL of the `custom:infinite-flight` provider in Supabase. See lib/auth/if-discovery.ts.
export function GET() {
  return NextResponse.json(ifOpenIdConfiguration)
}
