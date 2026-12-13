// Making a save survive a request that dies without an answer. On a phone, starting the .fpl download could cancel the
// save sent right after it: the export now saves first, and a dead request is sent once more.

/** How long the export waits for the save before it starts the download anyway. */
export const SAVE_BEFORE_DOWNLOAD_MS = 4000
export const SAVE_RETRY_DELAY_MS = 1000
/** How far back a retried save looks for the plan an earlier attempt may have created. Long: a phone left in the
 * background suspends the page, so the next attempt can come hours later. Only an identical plan matches. */
export const SAVE_RETRY_WINDOW_MS = 24 * 60 * 60 * 1000

/** Resolves when `work` ends (well or badly) or after `ms`, whichever comes first. */
export function settleWithin(work: Promise<unknown>, ms: number): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms)
    const done = () => {
      clearTimeout(timer)
      resolve()
    }
    work.then(done, done)
  })
}

/** Sends once more, after a pause, when the request throws (no answer at all). An error status is an answer. */
export async function sendWithRetry<T>(send: (retry: boolean) => Promise<T>, delayMs = SAVE_RETRY_DELAY_MS): Promise<T> {
  try {
    return await send(false)
  } catch {
    await new Promise((resolve) => setTimeout(resolve, delayMs))
    return send(true)
  }
}

/**
 * What the autosave should save now. A plan that was downloaded but whose save got no answer may well be saved
 * already: a draft of it would sit next to the exported one, so the export is sent again until it is confirmed.
 * `current`, `saved` and `exported` are fingerprints of the page, the saved row and the last download.
 */
export function nextAutosave(page: {
  current: string
  saved: string | null
  exported: string | null
  savedStatus: "draft" | "exported" | null
}): "draft" | "exported" | null {
  const downloaded = page.exported === page.current
  if (downloaded && !(page.savedStatus === "exported" && page.saved === page.current)) return "exported"
  return page.saved === page.current ? null : "draft"
}

type Point = { name: string; lat: number; lng: number; altitude: number }
type Plan = {
  status: string
  flight_number: string | null
  origin_airport: string
  destination_airport: string
  includes_branding: boolean
  flight_time_minutes: number | null
  waypoints: Point[]
}

/** The row among `rows` holding exactly this plan: what the first attempt of a retried save wrote. */
export function findSamePlan<T extends Plan>(rows: T[], plan: Plan): T | null {
  const fingerprint = (p: Plan) =>
    JSON.stringify([
      p.status,
      p.flight_number,
      p.origin_airport,
      p.destination_airport,
      p.includes_branding,
      p.flight_time_minutes,
      p.waypoints.map((w) => [w.name, w.lat, w.lng, w.altitude]),
    ])
  const wanted = fingerprint(plan)
  return rows.find((row) => fingerprint(row) === wanted) ?? null
}
