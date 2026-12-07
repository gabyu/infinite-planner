// A member's year in review: the numbers and the busiest airports, from their exported flight plans.

export type LatLngAlt = [lat: number, lng: number, altitudeFt: number]

export interface ReviewFlight {
  origin: string
  destination: string
  path: LatLngAlt[]
  flightTimeMinutes?: number | null
  /** Length of the full route, when `path` was thinned and no longer measures it. */
  distanceNm?: number
  /** When the plan was created (epoch milliseconds): the order the review plays them in. */
  at?: number
}

export interface ReviewAirport {
  icao: string
  /** IATA code when there is one, else the ICAO code. */
  code: string
  city: string
  country: string
  lat: number
  lng: number
  elevationFt: number
  /** [lat, lng, lat, lng] of both ends of each runway that has coordinates. */
  runways: [number, number, number, number][]
}

export interface Hub {
  airport: ReviewAirport
  departures: number
  arrivals: number
}

export interface ReviewSummary {
  flights: number
  airports: number
  countries: number
  distanceNm: number
  /** null when no plan carries a flight time. */
  flightMinutes: number | null
  longest: { origin: string; destination: string; distanceNm: number } | null
  /** The busiest airport, plus the second one only when it is really active. */
  hubs: Hub[]
}

// A second airport gets its own part of the video from this many departures + arrivals.
export const SECOND_HUB_MIN_MOVEMENTS = 3

const DEG = Math.PI / 180
const EARTH_NM = 3440.065

export function distanceNm(a: ArrayLike<number>, b: ArrayLike<number>) {
  const s =
    Math.sin(((b[0] - a[0]) * DEG) / 2) ** 2 + Math.cos(a[0] * DEG) * Math.cos(b[0] * DEG) * Math.sin(((b[1] - a[1]) * DEG) / 2) ** 2
  return 2 * EARTH_NM * Math.asin(Math.min(1, Math.sqrt(s)))
}

export function pathLengthNm(path: LatLngAlt[]) {
  let total = 0
  for (let i = 1; i < path.length; i++) total += distanceNm(path[i - 1], path[i])
  return total
}

export function summarizeYear(flights: ReviewFlight[], airports: Record<string, ReviewAirport>): ReviewSummary {
  const movements = new Map<string, { departures: number; arrivals: number }>()
  const move = (icao: string, kind: "departures" | "arrivals") => {
    const entry = movements.get(icao) ?? { departures: 0, arrivals: 0 }
    entry[kind]++
    movements.set(icao, entry)
  }

  let total = 0
  let minutes = 0
  let longest: ReviewSummary["longest"] = null
  for (const flight of flights) {
    move(flight.origin, "departures")
    move(flight.destination, "arrivals")
    const length = flight.distanceNm ?? pathLengthNm(flight.path)
    total += length
    minutes += flight.flightTimeMinutes ?? 0
    if (!longest || length > longest.distanceNm) longest = { origin: flight.origin, destination: flight.destination, distanceNm: length }
  }

  const ranked = [...movements]
    .filter(([icao]) => airports[icao])
    .map(([icao, m]) => ({ airport: airports[icao], ...m }))
    .sort(
      (a, b) =>
        b.departures + b.arrivals - (a.departures + a.arrivals) ||
        b.departures - a.departures ||
        a.airport.icao.localeCompare(b.airport.icao),
    )
  const hubs = ranked.slice(0, 2).filter((hub, i) => i === 0 || hub.departures + hub.arrivals >= SECOND_HUB_MIN_MOVEMENTS)

  return {
    flights: flights.length,
    airports: movements.size,
    countries: new Set(ranked.map((hub) => hub.airport.country)).size,
    distanceNm: Math.round(total),
    flightMinutes: minutes > 0 ? minutes : null,
    longest: longest && { ...longest, distanceNm: Math.round(longest.distanceNm) },
    hubs,
  }
}
