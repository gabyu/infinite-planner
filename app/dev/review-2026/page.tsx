import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ReviewStudio } from "@/components/dev/review-studio"
import { reviewAirports } from "@/lib/review/airports"
import { localFlights } from "@/lib/review/local-flights"
import { SAMPLE_AIRPORT_CODES } from "@/lib/review/sample"

export const metadata: Metadata = { title: "2026 review preview", robots: { index: false, follow: false } }

// Local prototype of the members' 2026 review, on invented members and on the flight files kept on this machine.
// Answers 404 in every production build.
export default function Review2026Preview() {
  if (process.env.NODE_ENV === "production") notFound()
  const local = localFlights()
  const codes = [...SAMPLE_AIRPORT_CODES, ...local.flatMap((flight) => [flight.origin, flight.destination])]
  return <ReviewStudio airports={reviewAirports(new Set(codes))} localFlights={local} />
}
