import { ExploreEditor, type EditorPick, type EditorPlan } from "@/components/admin/explore-editor"
import { PageHeader } from "@/components/admin/page-header"
import { getSessionContext, requireAdmin } from "@/lib/admin/auth"
import { planPath } from "@/lib/plan-slug"

export const dynamic = "force-dynamic"

interface PickRow {
  id: string
  plan_id: string
  public_id: string
  origin_airport: string
  destination_airport: string
  flight_number: string | null
  pick_position: number
  note: string | null
  live: boolean
  author_name: string
}

interface PlanRow {
  id: string
  public_id: string
  origin_airport: string
  destination_airport: string
  flight_number: string | null
  published_at: string | null
  author_name: string
  moderation_status: "ok" | "hidden"
}

export default async function ExploreEditorPage() {
  await requireAdmin()
  const ctx = await getSessionContext()
  if (!ctx) return null

  const [picksResult, plansResult] = await Promise.all([
    ctx.supabase.rpc("admin_list_picks"),
    ctx.supabase.rpc("admin_list_library_plans"),
  ])
  // Saving replaces the whole selection, so an editor must never start from a list that failed to load.
  if (picksResult.error) throw new Error(`Could not load the pinned plans: ${picksResult.error.message}`)

  const href = (row: PickRow | PlanRow) =>
    planPath({ origin: row.origin_airport, destination: row.destination_airport, flightNumber: row.flight_number, publicId: row.public_id })
  const picks: EditorPick[] = ((picksResult.data ?? []) as PickRow[]).map((row) => ({
    planId: row.plan_id,
    note: row.note ?? "",
    href: href(row),
    origin: row.origin_airport,
    destination: row.destination_airport,
    flightNumber: row.flight_number,
    authorName: row.author_name,
    live: row.live,
  }))
  const plans: EditorPlan[] = ((plansResult.data ?? []) as PlanRow[])
    .filter((row) => row.moderation_status === "ok")
    .map((row) => ({
      id: row.id,
      href: href(row),
      origin: row.origin_airport,
      destination: row.destination_airport,
      flightNumber: row.flight_number,
      authorName: row.author_name,
    }))

  return (
    <>
      <PageHeader
        title="Explore"
        description="The top of the Explore page: the plans you pin come first, in this order; the most popular ones fill in the rest."
      />
      <ExploreEditor initial={picks} plans={plans} />
    </>
  )
}
