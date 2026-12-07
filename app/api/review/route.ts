import { json, requireUser } from "@/lib/flight-plan-server"
import { MAX_FLIGHT_PLANS_PER_USER, type StoredWaypoint } from "@/lib/flight-plans"
import { allowAction } from "@/lib/rate-limit"
import { reviewAirports } from "@/lib/review/airports"
import { REVIEW_YEAR, reviewEnabled } from "@/lib/review/config"
import { thinForReview } from "@/lib/review/thin"
import { pathLengthNm, type LatLngAlt, type ReviewAirport, type ReviewFlight } from "@/lib/review/summary"

// A browser should not download more than this many points in all (about 1.5 MB as JSON).
const POINT_BUDGET = 60_000

export interface ReviewData {
  year: number
  flights: ReviewFlight[]
  airports: Record<string, ReviewAirport>
}

interface Row {
  origin_airport: string
  destination_airport: string
  waypoints: StoredWaypoint[]
  created_at: string
  flight_time_minutes: number | null
}

// Everything the signed-in member's review is drawn from: their exported plans of the year, oldest first, with the
// route thinned (see thinForReview) and the airports those plans touch. Own rows only (RLS). Nothing is stored.
export async function GET(request: Request) {
  if (!reviewEnabled()) return json({ error: "Not found." }, 404)
  const auth = await requireUser(request)
  if (auth.error) return auth.error
  if (!allowAction(auth.user.id, 6)) return json({ error: "Too many requests. Try again in a minute." }, 429)

  const { data, error } = await auth.supabase
    .from("flight_plans")
    .select("origin_airport, destination_airport, waypoints, created_at, flight_time_minutes")
    .eq("status", "exported")
    .gte("created_at", `${REVIEW_YEAR}-01-01T00:00:00Z`)
    .lt("created_at", `${REVIEW_YEAR + 1}-01-01T00:00:00Z`)
    .order("created_at", { ascending: true })
    .limit(MAX_FLIGHT_PLANS_PER_USER)
  if (error) {
    console.error("Loading the review failed:", error.message)
    return json({ error: "Couldn't load your review." }, 500)
  }

  const rows = data as unknown as Row[]
  const paths = rows.map((row) =>
    (Array.isArray(row.waypoints) ? row.waypoints : [])
      .filter((w) => Number.isFinite(w?.lat) && Number.isFinite(w?.lng))
      .map((w) => [w.lat, w.lng, Number.isFinite(w.altitude) ? w.altitude : 0] as LatLngAlt),
  )

  // A heavy account is thinned harder, never cut: every plan still counts.
  let thinned: LatLngAlt[][] = []
  for (const step of [40, 80, 160, 320]) {
    thinned = paths.map((path) => thinForReview(path, 80, step))
    if (thinned.reduce((sum, path) => sum + path.length, 0) <= POINT_BUDGET) break
  }

  const flights: ReviewFlight[] = []
  rows.forEach((row, i) => {
    if (thinned[i].length < 2) return
    flights.push({
      origin: row.origin_airport,
      destination: row.destination_airport,
      path: thinned[i],
      // Measured on the whole route: thinning would shave the corners.
      distanceNm: Math.round(pathLengthNm(paths[i])),
      flightTimeMinutes: row.flight_time_minutes,
      at: Date.parse(row.created_at),
    })
  })

  const airports = reviewAirports(flights.flatMap((flight) => [flight.origin, flight.destination]))
  return json({ year: REVIEW_YEAR, flights, airports } satisfies ReviewData)
}
