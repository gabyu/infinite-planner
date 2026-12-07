import "server-only"

/** The year the review covers. Plans are counted by the UTC date they were created (exported) on. */
export const REVIEW_YEAR = 2026

/**
 * The launch switch. The review is off wherever REVIEW_ENABLED is not "true" (production until the release), and always
 * on in development. Off: the page and its data route answer 404 and the dashboard shows no link.
 */
export function reviewEnabled() {
  return process.env.NODE_ENV === "development" || process.env.REVIEW_ENABLED === "true"
}
