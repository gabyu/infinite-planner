import {
  flightPlanBodySchema,
  flightPlanColumns,
  isMissingExtraColumn,
  json,
  nothingLostWithoutOptional,
  requireUser,
  withoutExtraNumbers,
} from "@/lib/flight-plan-server"
import { findSamePlan, SAVE_RETRY_WINDOW_MS } from "@/lib/flight-plan-save"
import { MAX_FLIGHT_PLANS_PER_USER } from "@/lib/flight-plans"

// Creates a flight plan for the signed-in user: the first autosave of a draft, or an export of a
// plan that was never autosaved.
export async function POST(request: Request) {
  const auth = await requireUser(request)
  if (auth.error) return auth.error
  const { supabase, user } = auth

  const body = await request.json().catch(() => null)
  const parsed = flightPlanBodySchema.safeParse(body)
  if (!parsed.success) {
    return json({ error: parsed.error.issues[0]?.message ?? "Invalid flight plan." }, 400)
  }

  const columns = flightPlanColumns(parsed.data)

  // The browser never got the answer to its first attempt, which may have saved the plan all the same.
  if (body?.retry === true) {
    const { data: recent } = await supabase
      .from("flight_plans")
      .select("id, status, created_at, flight_number, origin_airport, destination_airport, includes_branding, flight_time_minutes, waypoints")
      .eq("source", parsed.data.source)
      .eq("status", columns.status)
      .eq("origin_airport", columns.origin_airport)
      .eq("destination_airport", columns.destination_airport)
      .gte("created_at", new Date(Date.now() - SAVE_RETRY_WINDOW_MS).toISOString())
    const saved = findSamePlan(recent ?? [], columns)
    if (saved) return json({ id: saved.id, status: saved.status, createdAt: saved.created_at }, 200)
  }

  const { count } = await supabase.from("flight_plans").select("id", { count: "exact", head: true })
  if ((count ?? 0) >= MAX_FLIGHT_PLANS_PER_USER) {
    return json({ error: `Your dashboard is full (${MAX_FLIGHT_PLANS_PER_USER} flight plans). Delete some to save more.` }, 409)
  }

  const create = (values: object) =>
    supabase.from("flight_plans").insert({ user_id: user.id, source: parsed.data.source, ...values }).select("id, status, created_at").single()
  let { data, error } = await create(columns)
  // A database without the extra_flight_numbers column yet: save the rest (nothing is lost with one number only).
  if (isMissingExtraColumn(error) && nothingLostWithoutOptional(columns)) {
    ;({ data, error } = await create(withoutExtraNumbers(columns)))
  }

  if (error || !data) {
    console.error("Saving a flight plan failed:", error?.message)
    return json({ error: "Couldn't save the flight plan." }, 500)
  }

  return json({ id: data.id, status: data.status, createdAt: data.created_at }, 201)
}
