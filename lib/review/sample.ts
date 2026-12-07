// Invented members for the preview. Routes are synthetic (runway, turn, great circle, descent, final): no
// member data and no tracker file is involved.
import { MAX_FLIGHT_PLANS_PER_USER } from "@/lib/flight-plans"
import { distanceNm, type LatLngAlt, type ReviewAirport, type ReviewFlight } from "./summary"

export const SAMPLE_MEMBERS = {
  "two-hubs": {
    label: "Two busy airports",
    flights: [
      "LFPG-OMDB", "OMDB-LFPG", "LFPG-KJFK", "KJFK-LFPG", "LFPG-WSSS", "LFPG-RJTT", "LFPG-FACT", "SBGR-LFPG", "LFPG-EGLL", "LEMD-LFPG",
      "LFPG-CYYZ", "KLAX-LFPG", "LFPG-VHHH", "LFPG-BIKF", "HKJK-LFPG", "OMDB-VABB", "VABB-OMDB", "OMDB-YSSY", "OMDB-WSSS", "ZSPD-OMDB",
      "OMDB-EGLL", "LFPG-SCEL", "OMDB-HKJK",
    ],
  },
  "one-hub": {
    label: "One home airport",
    flights: ["KLAX-PHNL", "KJFK-KLAX", "KLAX-RJTT", "KLAX-NZAA", "CYYZ-KLAX", "KLAX-SBGR", "KLAX-EGLL"],
  },
  "first-flight": { label: "A single flight plan", flights: ["WSSS-VHHH"] },
  // The most one account can hold (MAX_FLIGHT_PLANS_PER_USER): the heaviest review to draw.
  heaviest: { label: "500 flight plans", flights: heaviestFlights() },
}

function heaviestFlights() {
  const others = ["KJFK", "WSSS", "RJTT", "FACT", "SBGR", "EGLL", "LEMD", "CYYZ", "KLAX", "VHHH", "BIKF", "HKJK", "VABB", "YSSY", "SCEL", "ZSPD", "PHNL", "NZAA"]
  return Array.from({ length: MAX_FLIGHT_PLANS_PER_USER }, (_, i) => {
    const hub = i % 3 === 0 ? "OMDB" : "LFPG"
    const other = others[(i * 7) % others.length]
    return i % 2 === 0 ? `${hub}-${other}` : `${other}-${hub}`
  })
}

export type SampleMember = keyof typeof SAMPLE_MEMBERS

export const SAMPLE_AIRPORT_CODES = [
  ...new Set(Object.values(SAMPLE_MEMBERS).flatMap((m) => m.flights.flatMap((pair: string) => pair.split("-")))),
]

const DEG = Math.PI / 180

function bearing(a: [number, number], b: [number, number]) {
  const y = Math.sin((b[1] - a[1]) * DEG) * Math.cos(b[0] * DEG)
  const x = Math.cos(a[0] * DEG) * Math.sin(b[0] * DEG) - Math.sin(a[0] * DEG) * Math.cos(b[0] * DEG) * Math.cos((b[1] - a[1]) * DEG)
  return Math.atan2(y, x) / DEG
}

function destination([lat, lng]: [number, number], heading: number, nm: number): [number, number] {
  const d = nm / 3440.065
  const φ = lat * DEG
  const θ = heading * DEG
  const φ2 = Math.asin(Math.sin(φ) * Math.cos(d) + Math.cos(φ) * Math.sin(d) * Math.cos(θ))
  const λ2 = lng * DEG + Math.atan2(Math.sin(θ) * Math.sin(d) * Math.cos(φ), Math.cos(d) - Math.sin(φ) * Math.sin(φ2))
  return [φ2 / DEG, ((λ2 / DEG + 540) % 360) - 180]
}

const turnDifference = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180)

// The runway end whose direction is closest to the way the flight is going.
function runwayTowards(airport: ReviewAirport, heading: number, which: number) {
  if (airport.runways.length === 0) {
    const here: [number, number] = [airport.lat, airport.lng]
    return { from: here, to: destination(here, heading, 1.5), course: heading }
  }
  const [a, b, c, d] = airport.runways[which % airport.runways.length]
  const forward = bearing([a, b], [c, d])
  return turnDifference(forward, heading) <= 90
    ? { from: [a, b] as [number, number], to: [c, d] as [number, number], course: forward }
    : { from: [c, d] as [number, number], to: [a, b] as [number, number], course: bearing([c, d], [a, b]) }
}

// Points every ~150 NM from `a` towards `b` (both ends left out).
function greatCircleLeg(a: [number, number], b: [number, number]) {
  const length = distanceNm(a, b)
  const out: [number, number][] = []
  let here = a
  for (let flown = 150; flown < length - 75; flown += 150) {
    here = destination(here, bearing(here, b), 150)
    out.push(here)
  }
  return out
}

// A smooth curve from `start` (leaving on `startCourse`) to `end` (arriving on `endCourse`).
function curve(start: [number, number], startCourse: number, end: [number, number], endCourse: number, pull: number) {
  const c1 = destination(start, startCourse, pull)
  const c2 = destination(end, endCourse + 180, pull)
  const unwrap = (lng: number) => start[1] + ((((lng - start[1]) % 360) + 540) % 360) - 180
  return Array.from({ length: 17 }, (_, i) => {
    const t = i / 16
    const w = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3]
    const at = (k: 0 | 1) => [start, c1, c2, end].reduce((sum, p, j) => sum + w[j] * (k === 1 ? unwrap(p[1]) : p[0]), 0)
    return [at(0), ((at(1) + 540) % 360) - 180] as [number, number]
  })
}

function synthesize(origin: ReviewAirport, arrival: ReviewAirport, seed: number): ReviewFlight {
  const a: [number, number] = [origin.lat, origin.lng]
  const b: [number, number] = [arrival.lat, arrival.lng]
  const out = bearing(a, b)
  const inbound = bearing(b, a) + 180
  const departure = runwayTowards(origin, out, seed)
  const landing = runwayTowards(arrival, inbound, seed + 1)
  const spread = ((seed * 37) % 11) - 5
  const total = distanceNm(a, b)
  const reach = Math.min(48, total / 4)

  const climbOut = destination(departure.to, departure.course, Math.min(5, reach / 4))
  const exit = destination(a, out + spread * 3, reach)
  const entry = destination(b, bearing(b, a) + spread * 3, reach)
  const final = destination(landing.from, landing.course + 180, Math.min(13, reach / 2))
  const ground: [number, number][] = [
    departure.from,
    departure.to,
    ...curve(climbOut, departure.course, exit, bearing(exit, entry), reach / 2.5),
    ...greatCircleLeg(exit, entry),
    ...curve(entry, bearing(entry, exit) + 180, final, landing.course, reach / 2),
    landing.from,
    destination(landing.from, landing.course, 1.2),
  ]

  const along = [0]
  for (let i = 1; i < ground.length; i++) along.push(along[i - 1] + distanceNm(ground[i - 1], ground[i]))
  const length = along[along.length - 1]
  const cruise = Math.min(39000, 14000 + total * 22) + (spread % 3) * 1000
  const path: LatLngAlt[] = []
  ground.forEach((point, i) => {
    // Extra points along long legs, so the climb and the descent have their own altitudes.
    if (i > 0) {
      const steps = Math.floor((along[i] - along[i - 1]) / 12)
      for (let k = 1; k <= steps; k++) {
        const t = k / (steps + 1)
        const lng = ground[i - 1][1] + ((((point[1] - ground[i - 1][1]) % 360) + 540) % 360 - 180) * t
        path.push(profile([ground[i - 1][0] + (point[0] - ground[i - 1][0]) * t, ((lng + 540) % 360) - 180], along[i - 1] + (along[i] - along[i - 1]) * t))
      }
    }
    path.push(profile(point, along[i]))
  })
  function profile([lat, lng]: [number, number], flown: number): LatLngAlt {
    // Rolling on the runway, then about 450 ft/NM up and 320 ft/NM down to the touchdown point.
    const climb = origin.elevationFt + Math.max(0, flown - 1.6) * 450
    const descent = arrival.elevationFt + Math.max(0, length - 1.2 - flown) * 320
    return [lat, lng, Math.round(Math.min(cruise, climb, descent))]
  }
  return { origin: origin.icao, destination: arrival.icao, path, flightTimeMinutes: Math.round((total / 450) * 60 + 25) }
}

export function sampleFlights(member: SampleMember, airports: Record<string, ReviewAirport>): ReviewFlight[] {
  const flights = SAMPLE_MEMBERS[member].flights.flatMap((pair, i) => {
    const [from, to] = pair.split("-")
    // A few repeats, as a real member has on a favourite route.
    const times = member === "two-hubs" && i < 6 ? 2 : 1
    return airports[from] && airports[to] ? Array.from({ length: times }, (_, k) => synthesize(airports[from], airports[to], i * 3 + k * 5 + 1)) : []
  })
  // Dates spread over the two months since accounts opened, deliberately not in the order of the list.
  const first = Date.UTC(2026, 9, 6)
  return flights.map((flight, j) => ({ ...flight, at: first + (((j * 37) % flights.length) / flights.length) * 60 * 86_400_000 }))
}
