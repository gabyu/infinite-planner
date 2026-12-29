"use client"

import { INFINITE_FLIGHT_LOGIN, ProviderButtons } from "@/components/auth/provider-buttons"

// Shown on the dashboard and similar pages when nobody is signed in.
export function SignInPrompt({ message }: { message: string }) {
  return (
    <div className="flex max-w-xl flex-col items-start rounded-lg border bg-card px-6 py-8">
      <h2 className="text-sm font-medium">Sign in to continue</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{message}</p>
      <div className="mt-5">
        <ProviderButtons discordLabel={INFINITE_FLIGHT_LOGIN ? undefined : "Sign in with Discord"} />
      </div>
    </div>
  )
}
