import { Infinity as InfinityIcon } from "lucide-react"
import { DiscordIcon } from "@/components/discord-icon"
import { signInMethods } from "@/lib/auth/names"

// Bare icons on purpose: anything with a border or a background reads as a button in this table.
export function SignInIcons({ providers }: { providers: string[] | null | undefined }) {
  const label = signInMethods(providers)
  const discord = providers?.includes("discord")
  const infiniteFlight = providers?.includes("custom:infinite-flight")
  if (!discord && !infiniteFlight) return <>{label}</>

  return (
    <span className="inline-flex items-center gap-2 align-middle" title={label}>
      <span className="inline-flex gap-2" aria-hidden>
        {discord && <DiscordIcon className="h-4 w-4" />}
        {infiniteFlight && <InfinityIcon className="h-4 w-4" />}
      </span>
      <span className="sr-only">{label}</span>
    </span>
  )
}
