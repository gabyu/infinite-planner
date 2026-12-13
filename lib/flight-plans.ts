// Shared (client + server) types and helpers for saved flight plans.
// The table and its access rules: supabase/migrations/20261003000000_flight_plans.sql.

export const FLIGHT_PLAN_SOURCES = ["FlightRadar24", "FlightAware", "AeroHub", "Sketch", "Imported"] as const
export type FlightPlanSource = (typeof FLIGHT_PLAN_SOURCES)[number]

// A plan can be published unless it is recognised as coming from a tracker export (FlightRadar24, FlightAware, AeroHub Radar): plans designed
// here ('Sketch') and plans imported from any other source ('Imported', with a declaration) can. This mirrors the database setting
// app_settings.shareable_sources, which is the authority: the server refuses everything else whatever this says.
// This constant only decides what the interface offers.
export const SHAREABLE_SOURCES: readonly string[] = ["Sketch", "Imported"]

// Where a plan comes from, as a set that survives duplicating and editing (flight_plans.origin_sources, kept by a
// database trigger). A plan is tracker-derived when the set holds a source outside the allowed one, or is unknown.
// The one helper the interface uses; the SQL twin is public.is_tracker_derived().
export function isTrackerDerived(originSources: readonly string[] | null | undefined): boolean {
  if (!originSources || originSources.length === 0) return true
  return originSources.some((source) => !SHAREABLE_SOURCES.includes(source))
}

// The tracker files an admin may publish anyway. AeroHub is not one. The SQL twin is public.admin_may_publish().
export const ADMIN_PUBLISHABLE_TRACKERS: readonly string[] = ["FlightRadar24", "FlightAware"]

// Whether to offer publishing: anyone for a plan that isn't tracker-derived, admins for FlightRadar24 / FlightAware too.
export function canPublish(originSources: readonly string[] | null | undefined, isAdmin: boolean): boolean {
  if (!isTrackerDerived(originSources)) return true
  if (!isAdmin || !originSources || originSources.length === 0) return false
  return originSources.every((source) => SHAREABLE_SOURCES.includes(source) || ADMIN_PUBLISHABLE_TRACKERS.includes(source))
}

// Publishing asks for the owner's declaration (the checkbox) for any file that was not designed here.
export function needsDeclaration(originSources: readonly string[]): boolean {
  return originSources.some((source) => source === "Imported" || ADMIN_PUBLISHABLE_TRACKERS.includes(source))
}

// draft: autosaved while editing in Convert or Sketch, editable. exported: the FPL was
// downloaded, the plan is locked for good (the database refuses any change); further changes
// start from a duplicate, which is a new draft.
export const FLIGHT_PLAN_STATUSES = ["draft", "exported"] as const
export type FlightPlanStatus = (typeof FLIGHT_PLAN_STATUSES)[number]

// Who can open a plan: private (only the author) or public (listed in the library, indexed, and reachable by its
// link). Only an exported plan can leave private.
export const PLAN_VISIBILITIES = ["private", "public"] as const
export type PlanVisibility = (typeof PLAN_VISIBILITIES)[number]

export interface PlanShare {
  visibility: PlanVisibility
  publicId: string | null
}
export const PRIVATE_SHARE: PlanShare = { visibility: "private", publicId: null }

// A draft is saved about once a minute while it is being edited (only when something changed).
export const AUTOSAVE_INTERVAL_MS = 60_000

// What is stored in flight_plans.waypoints: just what the FPL needs, never editor state.
export interface StoredWaypoint {
  name: string
  lat: number
  lng: number
  altitude: number // feet
}

// A row as the dashboard list reads it. `waypoints` is left out of the list query
// (it can be large); a plan's file is rebuilt on the server when it is exported.
export interface FlightPlanSummary {
  id: string
  status: FlightPlanStatus
  source: FlightPlanSource
  // Every source the plan comes from, kept through copies and edits (see isTrackerDerived).
  origin_sources: string[]
  // 'hidden' when an admin took the plan off Explore (the owner sees a neutral message).
  moderation_status: "ok" | "hidden"
  created_at: string
  flight_number: string | null
  origin_airport: string
  destination_airport: string
  origin_airport_name: string | null
  destination_airport_name: string | null
  includes_branding: boolean
  flight_time_minutes: number | null
  visibility: PlanVisibility
  // A copy of someone else's plan (imported from the library).
  is_fork: boolean
  // Set once the plan has been shared; the plan page lives at /explore/plans/{...}-{public_id}.
  public_id: string | null
  // Shown first on the author's profile (only while public).
  featured: boolean
  // Kept with the plan, never in the FPL; editable from the dashboard.
  aircraft: string | null
  departure_runway: string | null
  arrival_runway: string | null
}

export const FLIGHT_PLAN_SUMMARY_COLUMNS =
  "id, status, source, origin_sources, moderation_status, created_at, flight_number, origin_airport, destination_airport, origin_airport_name, destination_airport_name, includes_branding, flight_time_minutes, visibility, public_id, is_fork, featured, aircraft, departure_runway, arrival_runway"

// How many dashboard rows one page of My flights shows.
export const HISTORY_PAGE_SIZE = 25

// Anyone can hold on to this many plans; past it, saving asks them to delete some.
// Keeps one account from filling the database (a plan is at most ~200 KB, usually far less).
export const MAX_FLIGHT_PLANS_PER_USER = 500

// The branding block needs the origin, the four MADE/WITH/INFINITE/PLANNER waypoints and
// the destination, so a plan shorter than this can't carry it.
export const BRANDING_MIN_WAYPOINTS = 6
export const BRAND_NAMES = ["MADE", "WITH", "INFINITE", "PLANNER"] as const

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// "2h 05m", "45m". Flight time is stored as whole minutes.
export function formatFlightTime(minutes: number | null | undefined): string | null {
  if (!minutes || minutes <= 0) return null
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}m`
  return `${h}h ${String(m).padStart(2, "0")}m`
}

export function sourceLabel(source: FlightPlanSource): string {
  return source === "Sketch" ? "Route Sketch" : source === "Imported" ? "Imported file" : source === "AeroHub" ? "AeroHub Radar" : source
}

/** The short tag for the dashboard row: "FR24", "FA", "Sketch", "File". `sourceLabel` is the full name (its tooltip). */
export function sourceShort(source: FlightPlanSource): string {
  return source === "FlightRadar24" ? "FR24" : source === "FlightAware" ? "FA" : source === "AeroHub" ? "AeroHub" : source === "Imported" ? "File" : "Sketch"
}

// Where a draft is reopened for editing: Sketch drafts in Sketch, imported ones in Convert.
export function flightPlanEditPath(plan: { id: string; source: FlightPlanSource; is_fork?: boolean }) {
  if (plan.is_fork) return `/convert?draft=${plan.id}&fork=1`
  return `${plan.source === "Sketch" ? "/sketch" : "/convert"}?draft=${plan.id}`
}
