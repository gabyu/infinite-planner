import { json, requireUser } from "@/lib/flight-plan-server"
import { checkPublicName } from "@/lib/auth/names"
import { copy } from "@/lib/copy"
import { getServiceRoleSupabase } from "@/lib/supabase/admin"

// Sets the public name of an account without a Discord identity (a Discord account's name follows Discord). Users have
// no write access to profiles.discord_username, so it goes through the service role; the account id only ever comes
// from the session.
export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  const auth = await requireUser(request)
  if (auth.error) return auth.error

  const providers = auth.user.identities?.map((identity) => identity.provider) ?? []
  if (!providers.includes("custom:infinite-flight") || providers.includes("discord")) {
    return json({ error: copy.auth.nameFailed }, 409)
  }

  const body = await request.json().catch(() => null)
  const checked = checkPublicName(body?.name)
  if ("error" in checked) return json({ error: checked.error }, 400)

  const service = getServiceRoleSupabase()
  if (!service) return json({ error: copy.auth.nameFailed }, 503)

  // Case-insensitive and literal: ilike reads % and _ as wildcards.
  const taken = await service
    .from("profiles")
    .select("id")
    .ilike("discord_username", checked.name.replace(/[\\%_]/g, "\\$&"))
    .neq("id", auth.user.id)
    .limit(1)
  if (taken.error) {
    console.error("Checking a public name failed:", taken.error.message)
    return json({ error: copy.auth.nameFailed }, 500)
  }
  if (taken.data.length) return json({ error: copy.auth.nameTaken }, 409)

  const { error } = await service.from("profiles").update({ discord_username: checked.name }).eq("id", auth.user.id)
  if (error) {
    console.error("Saving a public name failed:", error.message)
    return json({ error: copy.auth.nameFailed }, 500)
  }
  return json({ name: checked.name })
}
