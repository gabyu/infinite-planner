"use client"

import { Infinity as InfinityIcon } from "lucide-react"
import { DiscordIcon } from "@/components/discord-icon"
import { Button, type ButtonProps } from "@/components/ui/button"
import { signInWith } from "@/hooks/use-auth-user"
import { copy } from "@/lib/copy"

export const INFINITE_FLIGHT_LOGIN = process.env.NEXT_PUBLIC_IF_LOGIN_ENABLED === "true"

// Discord first; Infinite Flight only while its flag is on. Without `next` the visitor comes back to this page.
export function ProviderButtons({
  next,
  discordLabel = copy.auth.withDiscord,
  size,
  buttonClassName = "",
}: {
  next?: string
  discordLabel?: string
  size?: ButtonProps["size"]
  buttonClassName?: string
}) {
  return (
    <div className="flex flex-col gap-2">
      <Button size={size} className={`gap-2 ${buttonClassName}`} onClick={() => signInWith("discord", next)}>
        <DiscordIcon className="h-4 w-4" />
        {discordLabel}
      </Button>
      {INFINITE_FLIGHT_LOGIN && (
        <Button size={size} variant="outline" className={`gap-2 ${buttonClassName}`} onClick={() => signInWith("infinite-flight", next)}>
          <InfinityIcon className="h-4 w-4" aria-hidden />
          {copy.auth.withInfiniteFlight}
        </Button>
      )}
    </div>
  )
}
