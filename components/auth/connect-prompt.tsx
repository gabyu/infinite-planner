"use client"

import { useState } from "react"
import { Infinity as InfinityIcon } from "lucide-react"
import { INFINITE_FLIGHT_LOGIN } from "@/components/auth/provider-buttons"
import { Button } from "@/components/ui/button"
import { connectProvider, useAuthUser } from "@/hooks/use-auth-user"
import { copy } from "@/lib/copy"

// Shown on the dashboard after "I already use Discord", to finish the job.
export function ConnectPrompt() {
  const { user } = useAuthUser()
  const [failed, setFailed] = useState(false)
  if (!INFINITE_FLIGHT_LOGIN || !user) return null
  if (user.identities?.some((identity) => identity.provider === "custom:infinite-flight")) return null

  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 rounded-lg border bg-card px-4 py-3">
      <p className="text-sm">{failed ? copy.auth.connectFailed : copy.auth.connectPrompt}</p>
      <Button
        size="sm"
        className="gap-2"
        onClick={async () => setFailed((await connectProvider("infinite-flight", "/dashboard")) !== null)}
      >
        <InfinityIcon className="h-4 w-4" aria-hidden />
        {copy.auth.connectInfiniteFlight}
      </Button>
    </div>
  )
}
