"use client"

import { useEffect, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { getBrowserSupabase } from "@/lib/supabase/client"
import { supabaseProviderId, type ProviderKey } from "@/lib/auth/providers"

// The signed-in user (null when signed out, or when accounts aren't configured), plus
// whether the first session check has finished and whether accounts are configured at all. Display/UX only: whatever the user does with
// the answer is enforced again on the server (RLS and the API routes).
export function useAuthUser() {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [available, setAvailable] = useState(false)

  useEffect(() => {
    const supabase = getBrowserSupabase()
    setAvailable(!!supabase)
    if (!supabase) {
      setReady(true)
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setReady(true)
    })
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.subscription.unsubscribe()
  }, [])

  return { user, ready, available }
}

// Where a sign-in lands. A cold login started from the homepage goes to the dashboard;
// a login started anywhere else (Convert, Sketch, the nav...) brings the user back to where they were.
export function loginDestination() {
  const { pathname, search } = window.location
  return pathname === "/" ? "/dashboard" : pathname + search
}

// Starts the sign-in and brings the user back to `next` (a same-site path, e.g. a plan page with ?intent=like so
// the action they were after is carried out once they are signed in).
export async function signInWith(provider: ProviderKey, next: string = loginDestination()) {
  const supabase = getBrowserSupabase()
  if (!supabase) return
  await supabase.auth.signInWithOAuth({
    provider: supabaseProviderId(provider),
    options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
  })
}

// Attaches a second provider to the signed-in account. Returns the reason when it couldn't even start.
export async function connectProvider(provider: ProviderKey, next: string = loginDestination()) {
  const supabase = getBrowserSupabase()
  if (!supabase) return null
  const { error } = await supabase.auth.linkIdentity({
    provider: supabaseProviderId(provider),
    options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
  })
  return error?.message ?? null
}
