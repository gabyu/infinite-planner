// pnpm test:review-summary
import assert from "node:assert/strict"
import { summarizeYear, type ReviewAirport, type ReviewFlight } from "@/lib/review/summary"

const airport = (icao: string, country: string, lat: number, lng: number): ReviewAirport => ({
  icao,
  code: icao,
  city: icao,
  country,
  lat,
  lng,
  elevationFt: 0,
  runways: [],
})
const airports = Object.fromEntries(
  [airport("AAAA", "FR", 0, 0), airport("BBBB", "AE", 0, 10), airport("CCCC", "FR", 0, 20), airport("DDDD", "US", 0, 40)].map((a) => [a.icao, a]),
)
const flight = (origin: string, destination: string, flightTimeMinutes?: number): ReviewFlight => ({
  origin,
  destination,
  flightTimeMinutes,
  path: [
    [airports[origin].lat, airports[origin].lng, 0],
    [airports[destination].lat, airports[destination].lng, 0],
  ],
})

// Nothing planned.
const empty = summarizeYear([], airports)
assert.equal(empty.flights, 0)
assert.deepEqual(empty.hubs, [])
assert.equal(empty.longest, null)

// One flight: one airport only, the departure one.
const one = summarizeYear([flight("AAAA", "BBBB")], airports)
assert.deepEqual(one.hubs.map((h) => h.airport.icao), ["AAAA"])
assert.equal(one.airports, 2)
assert.equal(one.countries, 2)
assert.equal(one.distanceNm, 600)
assert.equal(one.flightMinutes, null)

// One real base: the other airports stay below the threshold.
const single = summarizeYear([flight("AAAA", "BBBB"), flight("BBBB", "AAAA"), flight("AAAA", "CCCC"), flight("AAAA", "DDDD")], airports)
assert.deepEqual(single.hubs.map((h) => h.airport.icao), ["AAAA"])
assert.deepEqual([single.hubs[0].departures, single.hubs[0].arrivals], [3, 1])

// Two active airports, ordered by departures + arrivals; flight times add up.
const two = summarizeYear(
  [flight("AAAA", "BBBB", 60), flight("AAAA", "BBBB", 30), flight("BBBB", "AAAA"), flight("AAAA", "CCCC"), flight("BBBB", "DDDD")],
  airports,
)
assert.deepEqual(two.hubs.map((h) => h.airport.icao), ["AAAA", "BBBB"])
assert.equal(two.flightMinutes, 90)
assert.equal(two.countries, 3)
assert.deepEqual(two.longest, { origin: "BBBB", destination: "DDDD", distanceNm: 1801 })

// A thinned path carries the length of the whole route.
const measured = summarizeYear([{ ...flight("AAAA", "BBBB"), distanceNm: 777 }], airports)
assert.equal(measured.distanceNm, 777)
assert.equal(measured.longest?.distanceNm, 777)

// An airport missing from the dataset counts as an airport but is never a hub.
const unknown = summarizeYear([{ origin: "ZZZZ", destination: "AAAA", path: [[1, 1, 0], [0, 0, 0]] }], airports)
assert.deepEqual(unknown.hubs.map((h) => h.airport.icao), ["AAAA"])
assert.equal(unknown.airports, 2)

console.log("review summary: all checks passed.")
