"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { signInWith } from "@/hooks/use-auth-user"
import { copy } from "@/lib/copy"
import { getBrowserSupabase } from "@/lib/supabase/client"

// Offered to a new, empty Infinite Flight account: remove it, sign in with Discord, then connect the two.
export function AlreadyDiscordNotice({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function discard() {
    setBusy(true)
    setError(null)
    const response = await fetch("/api/account/discard-duplicate", { method: "POST" }).catch(() => null)
    if (!response?.ok) {
      const body = await response?.json().catch(() => null)
      // 401: already signed out, for example removed from another tab.
      setError(response && response.status !== 401 && body?.error ? body.error : copy.auth.discardFailed)
      setBusy(false)
      return
    }
    await getBrowserSupabase()?.auth.signOut({ scope: "local" })
    await signInWith("discord", "/dashboard?connect=infinite-flight")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{copy.auth.alreadyDiscordTitle}</DialogTitle>
          <DialogDescription>{copy.auth.alreadyDiscordBody}</DialogDescription>
        </DialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-col gap-2">
          <Button onClick={discard} disabled={busy}>
            {copy.auth.alreadyDiscordConfirm}
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
            {copy.auth.keepAccount}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
