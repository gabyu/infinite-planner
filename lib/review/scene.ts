// Everything the review's frames need, computed once: the geometry is heavy, drawing a frame must stay cheap.
import { LAND_BITMAP, LAND_HEIGHT, LAND_WIDTH } from "@/lib/data/globe-land"
import { distanceNm, summarizeYear, type Hub, type LatLngAlt, type ReviewAirport, type ReviewFlight, type ReviewSummary } from "./summary"

const DEG = Math.PI / 180

/** How far from a hub a departure or an arrival is followed. */
const HUB_TRACK_NM = 75
/** More movements than this would only pile lines on top of each other. */
const HUB_MAX_TRACKS = 60

/** The world map draws each pair of airports once, at most this many (the most flown first). */
const WORLD_MAX_ROUTES = 160

export const INTRO_AND_WORLD_S = 8.5
export const HUB_S = 7
export const END_S = 4.5

export interface WorldRoute {
  /** Densified great-circle points: lat, lng, altitude ft. */
  points: Float32Array
  /** Draw window inside the world scene, 0..1. */
  start: number
  length: number
  /** When the first flight of this route was created, if known. */
  at: number | null
}

export interface HubTrack {
  kind: "departure" | "arrival"
  /** East NM, north NM, height above the field in ft, distance flown along the track in NM. Ordered as flown. */
  points: Float32Array
  lengthNm: number
  /** When the flight was created (epoch ms), 0 if unknown. */
  at: number
  /** Seconds into the hub scene. */
  start: number
}

export interface HubScene {
  hub: Hub
  rank: 0 | 1
  tracks: HubTrack[]
  /** East/north NM of both runway ends. */
  runways: [number, number, number, number][]
}

/** "chronological": flights play in the order they were created. "as-given": in the order of the list. */
export type ReviewOrder = "chronological" | "as-given"

export interface ReviewScene {
  /** True when flights play in creation order and every one has a date, so the video can show the date. */
  chronological: boolean
  year: number
  pilot: string | null
  summary: ReviewSummary
  routes: WorldRoute[]
  /** Airports touched, as [lat, lng]. */
  stops: [number, number][]
  /** Land dots: lat, lng, grid row, grid column. */
  land: Float32Array
  /** Longitude the world map is centred on, and the box (degrees from it) that holds every route. */
  bounds: { centerLng: number; minX: number; maxX: number; minLat: number; maxLat: number }
  hubs: HubScene[]
  /** ICAO code -> the short code shown on screen. */
  codes: Record<string, string>
  duration: number
}

export const wrapLng = (degrees: number) => ((((degrees + 180) % 360) + 360) % 360) - 180

/** Degrees between two land dots. */
export const LAND_STEP = 0.9

let landPoints: Float32Array | null = null
function land() {
  if (landPoints) return landPoints
  const bits = Uint8Array.from(atob(LAND_BITMAP), (c) => c.charCodeAt(0))
  const out: number[] = []
  for (let row = 0; row * LAND_STEP < 138; row++)
    for (let col = 0; col * LAND_STEP < 360; col++) {
      const lat = 80 - row * LAND_STEP
      const lng = -180 + col * LAND_STEP
      const x = Math.min(LAND_WIDTH - 1, Math.floor(((lng + 180) / 360) * LAND_WIDTH))
      const y = Math.min(LAND_HEIGHT - 1, Math.floor(((90 - lat) / 180) * LAND_HEIGHT))
      const i = y * LAND_WIDTH + x
      if (bits[i >> 3] & (1 << (i & 7))) out.push(lat, lng, row, col)
    }
  return (landPoints = new Float32Array(out))
}

// Points about `stepDeg` apart on the great circle between two waypoints.
function greatCircle(a: LatLngAlt, b: LatLngAlt, stepDeg: number, out: number[]) {
  const v = (lat: number, lng: number) => [Math.cos(lat * DEG) * Math.sin(lng * DEG), Math.sin(lat * DEG), Math.cos(lat * DEG) * Math.cos(lng * DEG)]
  const p = v(a[0], a[1])
  const q = v(b[0], b[1])
  const angle = Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])))
  const steps = Math.max(1, Math.ceil(angle / DEG / stepDeg))
  const s = Math.sin(angle)
  for (let k = 1; k <= steps; k++) {
    const t = k / steps
    const w1 = s < 1e-6 ? 1 - t : Math.sin((1 - t) * angle) / s
    const w2 = s < 1e-6 ? t : Math.sin(t * angle) / s
    const x = p[0] * w1 + q[0] * w2
    const y = p[1] * w1 + q[1] * w2
    const z = p[2] * w1 + q[2] * w2
    out.push(Math.asin(Math.max(-1, Math.min(1, y))) / DEG, Math.atan2(x, z) / DEG, a[2] + (b[2] - a[2]) * t)
  }
}

function worldPoints(path: LatLngAlt[]) {
  // Terminal manoeuvres are far below one pixel on a world map: keep a point every ~0.4 degrees.
  const kept = path.filter((p, i) => {
    if (i === 0 || i === path.length - 1) return true
    return Math.floor(distanceAlong(path, i) / 60) !== Math.floor(distanceAlong(path, i - 1) / 60)
  })
  const out: number[] = [kept[0][0], kept[0][1], kept[0][2]]
  for (let i = 1; i < kept.length; i++) greatCircle(kept[i - 1], kept[i], 1.6, out)
  return new Float32Array(out)
}

const alongCache = new WeakMap<LatLngAlt[], Float64Array>()
function distanceAlong(path: LatLngAlt[], index: number) {
  let along = alongCache.get(path)
  if (!along) {
    along = new Float64Array(path.length)
    for (let i = 1; i < path.length; i++) along[i] = along[i - 1] + distanceNm(path[i - 1], path[i])
    alongCache.set(path, along)
  }
  return along[index]
}

// There and back, and a route flown ten times, are the same line on a world map: draw it once.
function worldFlights(flights: ReviewFlight[]) {
  const pairs = new Map<string, { flight: ReviewFlight; flown: number; index: number }>()
  flights.forEach((flight, index) => {
    const key = [flight.origin, flight.destination].sort().join("-")
    const pair = pairs.get(key)
    if (pair) pair.flown++
    else pairs.set(key, { flight, flown: 1, index })
  })
  // The most flown pairs are kept, then drawn in the order of their first flight.
  return [...pairs.values()]
    .sort((a, b) => b.flown - a.flown)
    .slice(0, WORLD_MAX_ROUTES)
    .sort((a, b) => a.index - b.index)
    .map((pair) => pair.flight)
}

// The part of a flight within HUB_TRACK_NM of the airport, as local east/north/height, a point every NM at most.
function hubTrack(path: LatLngAlt[], airport: ReviewAirport, kind: HubTrack["kind"]): Omit<HubTrack, "start" | "at"> | null {
  const ordered = kind === "departure" ? path : [...path].reverse()
  const cos = Math.cos(airport.lat * DEG)
  const local = (p: LatLngAlt) => [wrapLng(p[1] - airport.lng) * cos * 60, (p[0] - airport.lat) * 60, Math.max(0, p[2] - airport.elevationFt)]
  const points: number[][] = [local(ordered[0])]
  let flown = 0
  for (let i = 1; i < ordered.length && flown < HUB_TRACK_NM; i++) {
    const a = local(ordered[i - 1])
    const b = local(ordered[i])
    const length = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (length < 0.02) continue
    const share = Math.min(1, (HUB_TRACK_NM - flown) / length)
    const steps = Math.ceil((length * share) / 1)
    for (let k = 1; k <= steps; k++) {
      const t = (k / steps) * share
      points.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t])
    }
    flown += length * share
  }
  if (points.length < 2) return null
  if (kind === "arrival") points.reverse()
  const out = new Float32Array(points.length * 4)
  let along = 0
  points.forEach((p, i) => {
    if (i > 0) along += Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1])
    out.set([p[0], p[1], p[2], along], i * 4)
  })
  return { kind, points: out, lengthNm: along }
}

export const HUB_TRAVEL_S = 3.4

function hubScene(hub: Hub, rank: 0 | 1, flights: ReviewFlight[], chronological: boolean): HubScene {
  const { airport } = hub
  const departures: Omit<HubTrack, "start">[] = []
  const arrivals: Omit<HubTrack, "start">[] = []
  for (const flight of flights) {
    if (flight.origin === airport.icao) {
      const track = hubTrack(flight.path, airport, "departure")
      if (track) departures.push({ ...track, at: flight.at ?? 0 })
    }
    if (flight.destination === airport.icao) {
      const track = hubTrack(flight.path, airport, "arrival")
      if (track) arrivals.push({ ...track, at: flight.at ?? 0 })
    }
  }
  // In creation order, a departure and an arrival take their true place. Otherwise they take turns, so both
  // happen all through the scene.
  let mixed: Omit<HubTrack, "start">[] = []
  if (chronological) mixed = [...departures, ...arrivals].sort((a, b) => a.at - b.at)
  else
    for (let i = 0; i < Math.max(departures.length, arrivals.length); i++) {
      if (departures[i]) mixed.push(departures[i])
      if (arrivals[i]) mixed.push(arrivals[i])
    }
  const shown =
    mixed.length <= HUB_MAX_TRACKS ? mixed : Array.from({ length: HUB_MAX_TRACKS }, (_, i) => mixed[Math.floor((i * mixed.length) / HUB_MAX_TRACKS)])
  const window = HUB_S - 0.6 - HUB_TRAVEL_S - 0.5
  const tracks = shown.map((track, i) => ({ ...track, start: 0.6 + (shown.length > 1 ? (i / (shown.length - 1)) * window : 0) }))

  const cos = Math.cos(airport.lat * DEG)
  const east = (lng: number) => wrapLng(lng - airport.lng) * cos * 60
  const north = (lat: number) => (lat - airport.lat) * 60
  const runways = airport.runways.map(([a, b, c, d]) => [east(b), north(a), east(d), north(c)] as [number, number, number, number])
  return { hub, rank, tracks, runways }
}

// The narrowest span of longitudes holding every point, so a member who flies the Pacific gets a Pacific-centred map.
function boundsOf(routes: WorldRoute[]) {
  const used = new Uint8Array(360)
  let minLat = 90
  let maxLat = -90
  for (const { points } of routes)
    for (let i = 0; i < points.length; i += 3) {
      used[Math.floor(wrapLng(points[i + 1]) + 180) % 360] = 1
      minLat = Math.min(minLat, points[i])
      maxLat = Math.max(maxLat, points[i])
    }
  let gapStart = 0
  let gapLength = 0
  let run = 0
  for (let i = 0; i < 720; i++) {
    run = used[i % 360] ? 0 : run + 1
    if (run > gapLength && run <= 360) {
      gapLength = run
      gapStart = i - run + 1
    }
  }
  // Index i is longitude i - 180, so the opposite side of the gap's middle sits at that middle's own index.
  const centerLng = gapLength === 0 || gapLength >= 360 ? 0 : wrapLng(gapStart + gapLength / 2)
  const half = (360 - gapLength) / 2
  return { centerLng, minX: -half, maxX: half, minLat, maxLat }
}

export function buildScene(
  flights: ReviewFlight[],
  airports: Record<string, ReviewAirport>,
  year: number,
  pilot: string | null,
  order: ReviewOrder = "chronological",
): ReviewScene {
  const usable = flights.filter((f) => f.path.length > 1)
  const chronological = order === "chronological"
  // A stable sort: flights without a date keep their place.
  if (chronological) usable.sort((a, b) => (a.at ?? 0) - (b.at ?? 0))
  const summary = summarizeYear(usable, airports)
  const drawn = worldFlights(usable)
  const routes = drawn.map((flight, i) => ({
    points: worldPoints(flight.path),
    start: drawn.length > 1 ? (i / (drawn.length - 1)) * 0.62 : 0.1,
    length: 0.38,
    at: flight.at ?? null,
  }))
  const stops = new Map<string, [number, number]>()
  for (const f of usable) {
    stops.set(f.origin, [f.path[0][0], f.path[0][1]])
    stops.set(f.destination, [f.path[f.path.length - 1][0], f.path[f.path.length - 1][1]])
  }
  const hubs = summary.hubs.map((hub, rank) => hubScene(hub, rank as 0 | 1, usable, chronological))
  return {
    chronological: chronological && usable.length > 0 && usable.every((f) => f.at !== undefined),
    year,
    pilot,
    summary,
    routes,
    stops: [...stops.values()],
    land: land(),
    bounds: boundsOf(routes),
    hubs,
    codes: Object.fromEntries([...stops.keys()].flatMap((icao) => (airports[icao] ? [[icao, airports[icao].code]] : []))),
    duration: INTRO_AND_WORLD_S + hubs.length * HUB_S + END_S,
  }
}
