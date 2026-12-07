import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { DashboardTabs } from "@/components/dashboard/dashboard-tabs"
import { PageShell } from "@/components/ds/page-shell"
import { ReviewExperience } from "@/components/review/review-experience"
import type { ReviewData } from "@/app/api/review/route"
import { copy } from "@/lib/copy"
import { reviewAirports } from "@/lib/review/airports"
import { SAMPLE_AIRPORT_CODES, sampleFlights } from "@/lib/review/sample"
import { pathLengthNm } from "@/lib/review/summary"
import { thinForReview } from "@/lib/review/thin"

export const metadata: Metadata = { title: "2026 review, member view", robots: { index: false, follow: false } }

// The member's page on a sample member, without signing in: the flights go through the same thinning as the download
// (thinForReview), so what you see is what a real member gets. Answers 404 in every production build.
export default function MemberPreview() {
  if (process.env.NODE_ENV === "production") notFound()
  const airports = reviewAirports(SAMPLE_AIRPORT_CODES)
  const flights = sampleFlights("two-hubs", airports).map((flight) => ({ ...flight, distanceNm: Math.round(pathLengthNm(flight.path)), path: thinForReview(flight.path) }))
  const data: ReviewData = { year: 2026, flights, airports }
  return (
    <div className="studio-theme min-h-screen bg-background text-foreground">
      <PageShell noBack title="Your 2026 review" description={`${copy.review.thanks} ${copy.review.intro}`}>
        <p className="mb-3 text-xs text-muted-foreground">Local preview of the member page, on a sample member.</p>
        <DashboardTabs current="review" review={{ year: 2026, href: "/review" }} />
        <ReviewExperience pilot="Sample pilot" initialData={data} />
      </PageShell>
    </div>
  )
}
