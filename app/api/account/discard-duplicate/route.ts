import { json, requireUser } from "@/lib/flight-plan-server"
import { canDiscard } from "@/lib/auth/duplicate-account"
import { getServiceRoleSupabase } from "@/lib/supabase/admin"

// The signed-in user's own empty, Infinite Flight-only account: may it be deleted (GET), and delete it (POST).
// The account id only ever comes from the session.
export const dynamic = "force-dynamic"

async function check(request: Request) {
  const auth = await requireUser(request)
  if (auth.error) return { error: auth.error }
  const service = getServiceRoleSupabase()
  if (!service) return { error: json({ error: "Accounts are not available right now." }, 503) }

  const id = auth.user.id
  const [account, profile, plans, likes] = await Promise.all([
    service.auth.admin.getUserById(id),
    service.from("profiles").select("role, publishing_blocked").eq("id", id).maybeSingle(),
    service.from("flight_plans").select("id", { count: "exact", head: true }).eq("user_id", id),
    service.from("plan_likes").select("plan_id", { count: "exact", head: true }).eq("user_id", id),
  ])
  // A lookup that failed is never read as "nothing there".
  const identities = account.data?.user?.identities
  if (account.error || !identities || profile.error || plans.error || plans.count === null || likes.error || likes.count === null) {
    console.error("Checking a duplicate account failed:", account.error ?? profile.error ?? plans.error ?? likes.error)
    return { error: json({ error: "Couldn't check this account. Try again." }, 500) }
  }

  const eligible = canDiscard({
    providers: identities.map((identity) => identity.provider),
    role: profile.data?.role ?? null,
    blocked: profile.data?.publishing_blocked ?? null,
    plans: plans.count,
    likes: likes.count,
  })
  return { service, id, eligible }
}

export async function GET(request: Request) {
  const result = await check(request)
  return result.error ?? json({ eligible: result.eligible })
}

export async function POST(request: Request) {
  const result = await check(request)
  if (result.error) return result.error
  if (!result.eligible) return json({ error: "This account is in use, so it can't be removed." }, 409)

  const { error } = await result.service.auth.admin.deleteUser(result.id)
  if (error) {
    console.error("Removing a duplicate account failed:", error.message)
    return json({ error: "Couldn't remove this account. Try again." }, 500)
  }
  return json({ ok: true })
}
