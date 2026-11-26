// Draws the review on a canvas. A frame depends only on the scene and the time, so the preview, the recorded
// video and the still image are all the same drawing.
import { ALTITUDE_RAMP, RAMP_MAX_FT } from "@/components/home/altitude-ramp"
import { END_S, HUB_S, HUB_TRAVEL_S, INTRO_AND_WORLD_S, LAND_STEP, wrapLng, type HubScene, type HubTrack, type ReviewScene } from "./scene"

export const VIDEO_SIZE = { width: 1080, height: 1920 }
export const IMAGE_SIZE = { width: 1080, height: 1350 }

export interface ReviewAssets {
  logo: CanvasImageSource
  fonts: { display: string; body: string; mono: string }
}

const COLORS = { sky: "#070a14", land: "#37456f", text: "#f3f6ff", muted: "#8d97b8", line: "rgba(141,151,184,0.2)" }
const MARGIN = 72

type Ctx = CanvasRenderingContext2D

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 3
const easeInOut = (t: number) => {
  const v = clamp(t)
  return v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2
}
const number = (v: number) => Math.round(v).toLocaleString("en-GB")
const plural = (n: number, word: string) => (n === 1 ? word : `${word}s`)

// The altitude colours of Infinite Planner (dark theme), in steps so a frame strokes a dozen paths, not thousands.
const BUCKETS = 16
const rgbOf = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const BUCKET_COLORS = Array.from({ length: BUCKETS }, (_, i) => {
  const ramp = ALTITUDE_RAMP.dark
  const t = (i / (BUCKETS - 1)) * (ramp.length - 1)
  const lo = Math.min(ramp.length - 2, Math.floor(t))
  const a = rgbOf(ramp[lo])
  const b = rgbOf(ramp[lo + 1])
  return `rgb(${a.map((v, k) => Math.round(lerp(v, b[k], t - lo))).join(",")})`
})
const bucketOf = (altitudeFt: number) => Math.round(clamp(altitudeFt / RAMP_MAX_FT) * (BUCKETS - 1))
const newPaths = () => Array.from({ length: BUCKETS }, () => new Path2D())

// Wide faint pass added on top of itself (the glow), then the sharp line.
// The wide pass is the expensive one: a crowded map goes without it (its lines already add up to a glow).
function strokeGlowing(ctx: Ctx, paths: Path2D[], width: number, alpha: number, glow = true) {
  ctx.lineCap = "round"
  ctx.lineJoin = "round"
  if (glow) {
    ctx.globalCompositeOperation = "lighter"
    ctx.globalAlpha = alpha * 0.13
    ctx.lineWidth = width * 4
    paths.forEach((path, i) => {
      ctx.strokeStyle = BUCKET_COLORS[i]
      ctx.stroke(path)
    })
  }
  ctx.globalCompositeOperation = "source-over"
  ctx.globalAlpha = alpha
  ctx.lineWidth = width
  paths.forEach((path, i) => {
    ctx.strokeStyle = BUCKET_COLORS[i]
    ctx.stroke(path)
  })
  ctx.globalAlpha = 1
}

const sprites = new Map<number, HTMLCanvasElement>()
function glowSprite(bucket: number) {
  let sprite = sprites.get(bucket)
  if (!sprite) {
    sprite = document.createElement("canvas")
    sprite.width = sprite.height = 64
    const g = sprite.getContext("2d")!
    const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    gradient.addColorStop(0, "rgba(255,255,255,0.95)")
    gradient.addColorStop(0.18, BUCKET_COLORS[bucket].replace("rgb", "rgba").replace(")", ",0.85)"))
    gradient.addColorStop(1, BUCKET_COLORS[bucket].replace("rgb", "rgba").replace(")", ",0)"))
    g.fillStyle = gradient
    g.fillRect(0, 0, 64, 64)
    sprites.set(bucket, sprite)
  }
  return sprite
}

function text(
  ctx: Ctx,
  value: string,
  x: number,
  y: number,
  options: { size: number; family: string; weight?: number; color?: string; align?: CanvasTextAlign; maxWidth?: number },
) {
  const { size, family, weight = 400, color = COLORS.text, align = "left", maxWidth } = options
  let px = size
  ctx.font = `${weight} ${px}px ${family}`
  if (maxWidth) {
    const measured = ctx.measureText(value).width
    if (measured > maxWidth) px = Math.floor((px * maxWidth) / measured)
    ctx.font = `${weight} ${px}px ${family}`
  }
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = "alphabetic"
  ctx.fillText(value, x, y)
  return ctx.measureText(value).width
}

function stat(ctx: Ctx, assets: ReviewAssets, value: string, label: string, x: number, y: number, maxWidth: number, size = 96) {
  text(ctx, value, x, y, { size, family: assets.fonts.display, weight: 600, maxWidth })
  text(ctx, label, x, y + size * 0.52, { size: Math.max(32, size * 0.42), family: assets.fonts.body, color: COLORS.muted, maxWidth })
}

function brand(ctx: Ctx, assets: ReviewAssets, x: number, centerY: number, markSize: number, align: "left" | "right" = "left") {
  const size = markSize * 0.58
  ctx.font = `600 ${size}px ${assets.fonts.display}`
  const gap = markSize * 0.24
  const width = markSize + gap + ctx.measureText("Infinite Planner").width
  const left = align === "left" ? x : x - width
  ctx.drawImage(assets.logo, left, centerY - markSize / 2, markSize, markSize)
  text(ctx, "Infinite Planner", left + markSize + gap, centerY + size * 0.34, { size, family: assets.fonts.display, weight: 600 })
}

function altitudeLegend(ctx: Ctx, assets: ReviewAssets, x: number, y: number, width: number) {
  const gradient = ctx.createLinearGradient(x, 0, x + width, 0)
  ALTITUDE_RAMP.dark.forEach((color, i) => gradient.addColorStop(i / (ALTITUDE_RAMP.dark.length - 1), color))
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.roundRect(x, y, width, 10, 5)
  ctx.fill()
  const options = { size: 28, family: assets.fonts.mono, color: COLORS.muted }
  text(ctx, "0 ft", x, y + 44, options)
  text(ctx, "40,000 ft", x + width, y + 44, { ...options, align: "right" })
}

// ---- World map ----------------------------------------------------------------------------------------------

const Y_STRETCH = 1.25

interface Camera {
  /** Degrees from the map's centre longitude, and latitude, shown at (x, y). */
  lngOffset: number
  lat: number
  pixelsPerDegree: number
  x: number
  y: number
}

function fitCamera(scene: ReviewScene, x: number, y: number, width: number, height: number): Camera {
  const { minX, maxX, minLat, maxLat } = scene.bounds
  const spanX = Math.max(maxX - minX, 28)
  const spanY = Math.max(maxLat - minLat, 18)
  return {
    lngOffset: (minX + maxX) / 2,
    lat: (minLat + maxLat) / 2,
    pixelsPerDegree: Math.min(22, width / spanX, height / (spanY * Y_STRETCH)),
    x,
    y,
  }
}

function drawMap(ctx: Ctx, scene: ReviewScene, camera: Camera, reveal: number, viewHeight: number) {
  const k = camera.pixelsPerDegree
  const { centerLng } = scene.bounds
  const px = (offset: number) => camera.x + (offset - camera.lngOffset) * k
  const py = (lat: number) => camera.y - (lat - camera.lat) * k * Y_STRETCH

  // Dots stay at least 7 px apart: closer than that they smear into stripes.
  const every = Math.max(1, Math.ceil(7 / (LAND_STEP * k)))
  const radius = clamp(every * LAND_STEP * k * 0.24, 1.4, 5)
  ctx.fillStyle = COLORS.land
  ctx.beginPath()
  for (let i = 0; i < scene.land.length; i += 4) {
    if (scene.land[i + 2] % every || scene.land[i + 3] % every) continue
    const y = py(scene.land[i])
    if (y < -radius || y > viewHeight + radius) continue
    const x = px(wrapLng(scene.land[i + 1] - centerLng))
    if (x < -radius || x > 1080 + radius) continue
    ctx.moveTo(x + radius, y)
    ctx.arc(x, y, radius, 0, Math.PI * 2)
  }
  ctx.fill()

  const paths = newPaths()
  const heads: [number, number, number][] = []
  for (const route of scene.routes) {
    const f = easeInOut((reveal - route.start) / route.length)
    if (f <= 0) continue
    const p = route.points
    const segments = p.length / 3 - 1
    const upTo = f * segments
    for (let s = 0; s < upTo; s++) {
      const i = s * 3
      const part = Math.min(1, upTo - s)
      const a = wrapLng(p[i + 1] - centerLng)
      const b = wrapLng(p[i + 4] - centerLng)
      if (Math.abs(b - a) > 180) continue
      const x0 = px(a)
      const y0 = py(p[i])
      const x1 = lerp(x0, px(b), part)
      const y1 = lerp(y0, py(p[i + 3]), part)
      const altitude = lerp(p[i + 2], p[i + 5], part / 2)
      const bucket = bucketOf(altitude)
      paths[bucket].moveTo(x0, y0)
      paths[bucket].lineTo(x1, y1)
      if (f < 1 && s + 1 >= upTo) heads.push([x1, y1, bucket])
    }
  }
  const crowd = clamp(Math.sqrt(30 / Math.max(1, scene.routes.length)), 0.5, 1)
  strokeGlowing(ctx, paths, 3 * crowd, 0.5 + 0.45 * crowd, scene.routes.length <= 60)

  ctx.globalCompositeOperation = "lighter"
  for (const [x, y, bucket] of heads) ctx.drawImage(glowSprite(bucket), x - 22, y - 22, 44, 44)
  ctx.globalCompositeOperation = "source-over"

  ctx.fillStyle = COLORS.text
  ctx.globalAlpha = 0.9 * easeOut(reveal * 1.6)
  ctx.beginPath()
  for (const [lat, lng] of scene.stops) {
    const x = px(wrapLng(lng - centerLng))
    const y = py(lat)
    ctx.moveTo(x + 4 * crowd, y)
    ctx.arc(x, y, 4 * crowd, 0, Math.PI * 2)
  }
  ctx.fill()
  ctx.globalAlpha = 1

  // The busiest airports are named once the map has been drawn.
  const named = easeOut((reveal - 0.72) / 0.2)
  if (named <= 0) return
  for (const { hub } of scene.hubs) {
    const x = px(wrapLng(hub.airport.lng - centerLng))
    const y = py(hub.airport.lat)
    ctx.globalAlpha = named
    ctx.strokeStyle = COLORS.text
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(x, y, 13, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}

function worldScene(ctx: Ctx, scene: ReviewScene, assets: ReviewAssets, t: number) {
  const { summary } = scene
  const end = fitCamera(scene, 540, 890, 980, 760)
  const home = scene.hubs[0]?.hub.airport
  const homeOffset = home ? wrapLng(home.lng - scene.bounds.centerLng) : end.lngOffset
  const homeLat = home ? home.lat : end.lat
  const startK = Math.max(15, end.pixelsPerDegree * 2.4)

  // Starts close on the busiest airport, pulls back as the routes draw, then dives back in for the next part.
  const out = easeInOut((t - 0.7) / 5.6)
  const dive = scene.hubs.length > 0 ? easeInOut((t - (INTRO_AND_WORLD_S - 0.9)) / 0.9) : 0
  const k = startK * (end.pixelsPerDegree / startK) ** out
  const camera: Camera = {
    ...end,
    pixelsPerDegree: k * 7 ** dive,
    lngOffset: lerp(lerp(homeOffset, end.lngOffset, out), homeOffset, dive),
    lat: lerp(lerp(homeLat, end.lat, out), homeLat, dive),
  }
  const reveal = clamp((t - 0.5) / 6.4)
  drawMap(ctx, scene, camera, reveal, VIDEO_SIZE.height)
  scrim(ctx, 0, 620, true)
  scrim(ctx, 1180, VIDEO_SIZE.height, false)

  text(ctx, `My ${scene.year}`, MARGIN, 380, { size: 200, family: assets.fonts.display, weight: 700 })
  text(ctx, scene.pilot ? `Flight plans by ${scene.pilot}` : "Every flight I planned", MARGIN, 460, {
    size: 46,
    family: assets.fonts.body,
    color: COLORS.muted,
    maxWidth: 936,
  })

  const counted = easeOut(reveal)
  ctx.globalAlpha = easeOut((t - 0.6) / 0.6)
  stat(ctx, assets, number(summary.flights * counted), plural(summary.flights, "flight plan"), MARGIN, 1330, 440)
  stat(ctx, assets, number(summary.airports * counted), plural(summary.airports, "airport"), 560, 1330, 440)
  stat(ctx, assets, number(summary.distanceNm * counted), "nautical miles", MARGIN, 1500, 936)
  ctx.globalAlpha = 1
  altitudeLegend(ctx, assets, 660, 1668, 348)
}

function scrim(ctx: Ctx, from: number, to: number, top: boolean) {
  const gradient = ctx.createLinearGradient(0, from, 0, to)
  gradient.addColorStop(top ? 0 : 1, "rgba(7,10,20,0.95)")
  gradient.addColorStop(0.5, "rgba(7,10,20,0.7)")
  gradient.addColorStop(top ? 1 : 0, "rgba(7,10,20,0)")
  ctx.fillStyle = gradient
  ctx.fillRect(0, from, VIDEO_SIZE.width, to - from)
}

// ---- Airport close-up ---------------------------------------------------------------------------------------

// Top view of an airliner, nose towards +x.
const PLANE: [number, number][] = [
  [17, 0], [12, 2.4], [4, 2.8], [-4, 15], [-8, 15], [-4, 2.8], [-11, 2.2], [-15, 7], [-17, 7], [-15.5, 0],
  [-17, -7], [-15, -7], [-11, -2.2], [-4, -2.8], [-8, -15], [-4, -15], [4, -2.8], [12, -2.4],
]

type Project = (east: number, north: number, heightFt: number) => [number, number]

function pointAt(track: HubTrack, along: number) {
  const p = track.points
  let i = 4
  while (i < p.length - 4 && p[i + 3] < along) i += 4
  const span = p[i + 3] - p[i - 1]
  const t = span > 0 ? clamp((along - p[i - 1]) / span) : 1
  return { index: i / 4, east: lerp(p[i - 4], p[i], t), north: lerp(p[i - 3], p[i + 1], t), height: lerp(p[i - 2], p[i + 2], t) }
}

function airportScene(ctx: Ctx, scene: ReviewScene, hub: HubScene, assets: ReviewAssets, u: number) {
  const { airport } = hub.hub
  // Half of the screen's width in NM: drops in from far, then keeps closing on the runways.
  const radius = 17 + 17 * (1 - clamp(u / HUB_S)) + 70 * (1 - easeOut(u / 1.3))
  const scale = 540 / radius
  const yaw = (hub.rank === 0 ? -0.5 : 0.35) + 0.75 * (u / HUB_S)
  const cos = Math.cos(yaw)
  const sin = Math.sin(yaw)
  // A tilted view: north is foreshortened and height lifts the aircraft off the ground (exaggerated to be seen).
  const project: Project = (east, north, height) => [
    540 + (east * cos - north * sin) * scale,
    1010 - (east * sin + north * cos) * scale * 0.72 - (Math.min(height, 24000) / 6076) * scale * 4.2,
  ]

  ctx.strokeStyle = COLORS.line
  ctx.lineWidth = 2
  for (let ring = 10; ring <= 70; ring += 10) {
    ctx.beginPath()
    for (let a = 0; a <= 72; a++) {
      const [x, y] = project(Math.cos((a / 36) * Math.PI) * ring, Math.sin((a / 36) * Math.PI) * ring, 0)
      if (a === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }

  const shadows = new Path2D()
  const trails = newPaths()
  const comets = newPaths()
  const flying: { x: number; y: number; ground: [number, number]; angle: number; bucket: number; alpha: number }[] = []

  for (const track of hub.tracks) {
    const f = clamp((u - track.start) / HUB_TRAVEL_S)
    if (f <= 0) continue
    // Departures speed up as they leave; arrivals slow down as they come in.
    const eased = track.kind === "departure" ? f ** 1.45 : 1 - (1 - f) ** 1.45
    const along = eased * track.lengthNm
    const head = pointAt(track, along)
    const p = track.points
    let previous = project(p[0], p[1], p[2])
    shadows.moveTo(...project(p[0], p[1], 0))
    for (let n = 1; n <= head.index; n++) {
      const i = n * 4
      const last = n === head.index
      const east = last ? head.east : p[i]
      const north = last ? head.north : p[i + 1]
      const height = last ? head.height : p[i + 2]
      const next = project(east, north, height)
      const bucket = bucketOf(height + airport.elevationFt)
      trails[bucket].moveTo(...previous)
      trails[bucket].lineTo(...next)
      if (f < 1 && along - p[i + 3] < 9) {
        comets[bucket].moveTo(...previous)
        comets[bucket].lineTo(...next)
      }
      shadows.lineTo(...project(east, north, 0))
      previous = next
    }
    if (f < 1) {
      const behind = pointAt(track, Math.max(0, along - 0.6))
      const from = project(behind.east, behind.north, behind.height)
      const angle =
        along > 0.1
          ? Math.atan2(previous[1] - from[1], previous[0] - from[0])
          : Math.atan2(...(([a, b]) => [b[1] - a[1], b[0] - a[0]] as [number, number])([previous, project(p[4], p[5], p[6])]))
      flying.push({
        x: previous[0],
        y: previous[1],
        ground: project(head.east, head.north, 0),
        angle,
        bucket: bucketOf(head.height + airport.elevationFt),
        alpha: Math.min(1, f / 0.08, (1 - f) / 0.08),
      })
    }
  }

  ctx.strokeStyle = "rgba(141,151,184,0.16)"
  ctx.lineWidth = 2
  ctx.stroke(shadows)
  const crowd = clamp(Math.sqrt(18 / Math.max(1, hub.tracks.length)), 0.55, 1)
  strokeGlowing(ctx, trails, 3 * crowd, 0.35 + 0.3 * crowd, hub.tracks.length <= 30)
  strokeGlowing(ctx, comets, 5, 1)

  // Over the trails and under the aircraft, so the runways stay readable.
  ctx.lineCap = "round"
  for (const [width, alpha] of [[16, 0.18], [Math.max(3, scale * 0.12), 0.95]] as const) {
    ctx.strokeStyle = COLORS.text
    ctx.globalAlpha = alpha
    ctx.lineWidth = width
    ctx.beginPath()
    for (const [e1, n1, e2, n2] of hub.runways) {
      ctx.moveTo(...project(e1, n1, 0))
      ctx.lineTo(...project(e2, n2, 0))
    }
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  for (const plane of flying) {
    ctx.globalAlpha = 0.45 * plane.alpha
    ctx.strokeStyle = BUCKET_COLORS[plane.bucket]
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(plane.x, plane.y)
    ctx.lineTo(...plane.ground)
    ctx.stroke()
    ctx.globalCompositeOperation = "lighter"
    ctx.globalAlpha = plane.alpha
    ctx.drawImage(glowSprite(plane.bucket), plane.x - 34, plane.y - 34, 68, 68)
    ctx.globalCompositeOperation = "source-over"
    ctx.save()
    ctx.translate(plane.x, plane.y)
    ctx.rotate(plane.angle)
    ctx.fillStyle = COLORS.text
    ctx.beginPath()
    PLANE.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)))
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }
  ctx.globalAlpha = 1

  scrim(ctx, 0, 660, true)
  scrim(ctx, 1280, VIDEO_SIZE.height, false)

  const alone = scene.hubs.length === 1
  text(ctx, airport.code, MARGIN, 390, { size: 230, family: assets.fonts.display, weight: 700 })
  text(ctx, airport.city, MARGIN, 475, { size: 60, family: assets.fonts.body, maxWidth: 936 })
  text(ctx, hub.rank === 1 ? "My second airport" : scene.summary.flights === 1 ? "Where I took off" : alone ? "My home airport" : "My busiest airport", MARGIN, 540, {
    size: 42,
    family: assets.fonts.body,
    color: COLORS.muted,
  })
  stat(ctx, assets, number(hub.hub.departures), plural(hub.hub.departures, "departure"), MARGIN, 1500, 440)
  stat(ctx, assets, number(hub.hub.arrivals), plural(hub.hub.arrivals, "arrival"), 560, 1500, 440)
  altitudeLegend(ctx, assets, 660, 1668, 348)
}

// ---- Totals -------------------------------------------------------------------------------------------------

function totals(scene: ReviewScene): [value: string, label: string][] {
  const { summary } = scene
  const rows: [string, string][] = [
    [number(summary.flights), plural(summary.flights, "flight plan")],
    [number(summary.distanceNm), "nautical miles"],
    [number(summary.airports), plural(summary.airports, "airport")],
    [number(summary.countries), summary.countries === 1 ? "country" : "countries"],
  ]
  if (summary.flightMinutes) rows.push([`${number(summary.flightMinutes / 60)} h`, "flight time entered"])
  if (summary.longest) {
    const code = (icao: string) => scene.hubs.find((h) => h.hub.airport.icao === icao)?.hub.airport.code ?? scene.codes[icao] ?? icao
    rows.push([`${code(summary.longest.origin)} to ${code(summary.longest.destination)}`, `longest route, ${number(summary.longest.distanceNm)} NM`])
  }
  return rows
}

function endScene(ctx: Ctx, scene: ReviewScene, assets: ReviewAssets, u: number) {
  ctx.globalAlpha = 1
  drawMap(ctx, scene, fitCamera(scene, 540, 900, 1000, 900), 1, VIDEO_SIZE.height)
  ctx.fillStyle = "rgba(7,10,20,0.8)"
  ctx.fillRect(0, 0, VIDEO_SIZE.width, VIDEO_SIZE.height)

  text(ctx, `My ${scene.year}`, MARGIN, 350, { size: 160, family: assets.fonts.display, weight: 700 })
  totals(scene).forEach(([value, label], i) => {
    const shown = easeOut((u - 0.25 - i * 0.14) / 0.6)
    ctx.globalAlpha = shown
    const y = 510 + i * 152 + (1 - shown) * 30
    text(ctx, value, MARGIN, y, { size: 80, family: assets.fonts.display, weight: 600, maxWidth: 936 })
    text(ctx, label, MARGIN, y + 46, { size: 34, family: assets.fonts.body, color: COLORS.muted })
  })
  ctx.globalAlpha = easeOut((u - 0.9) / 0.7)
  brand(ctx, assets, MARGIN, 1500, 132)
  text(ctx, "infiniteplanner.gabyu.com", MARGIN, 1630, { size: 36, family: assets.fonts.mono, color: COLORS.muted })
  ctx.globalAlpha = 1
}

// ---- Frame and still image ----------------------------------------------------------------------------------

export function drawFrame(ctx: Ctx, scene: ReviewScene, assets: ReviewAssets, time: number) {
  const t = clamp(time, 0, scene.duration)
  const hubsEnd = INTRO_AND_WORLD_S + scene.hubs.length * HUB_S
  ctx.fillStyle = COLORS.sky
  ctx.fillRect(0, 0, VIDEO_SIZE.width, VIDEO_SIZE.height)

  let local: number
  let length: number
  if (t < INTRO_AND_WORLD_S) {
    local = t
    length = INTRO_AND_WORLD_S
    worldScene(ctx, scene, assets, t)
  } else if (t < hubsEnd) {
    const index = Math.floor((t - INTRO_AND_WORLD_S) / HUB_S)
    local = t - INTRO_AND_WORLD_S - index * HUB_S
    length = HUB_S
    airportScene(ctx, scene, scene.hubs[index], assets, local)
  } else {
    local = t - hubsEnd
    length = END_S
    endScene(ctx, scene, assets, local)
  }

  // Scenes dip through the night sky. The first frame (Instagram's cover) and the last stay fully visible.
  const fadeIn = t < INTRO_AND_WORLD_S ? 1 : clamp(local / 0.35)
  const fadeOut = t >= hubsEnd ? 1 : clamp((length - local) / 0.35)
  const hidden = 1 - Math.min(fadeIn, fadeOut)
  if (hidden > 0) {
    ctx.globalAlpha = hidden
    ctx.fillStyle = COLORS.sky
    ctx.fillRect(0, 0, VIDEO_SIZE.width, VIDEO_SIZE.height)
    ctx.globalAlpha = 1
  }
  // The logo stays over everything, bottom left, clear of Instagram's own buttons; the end card shows it large.
  if (t < hubsEnd) brand(ctx, assets, MARGIN, 1690, 76)
}

export function drawImageCard(ctx: Ctx, scene: ReviewScene, assets: ReviewAssets) {
  ctx.fillStyle = COLORS.sky
  ctx.fillRect(0, 0, IMAGE_SIZE.width, IMAGE_SIZE.height)
  drawMap(ctx, scene, fitCamera(scene, 540, 530, 990, 470), 1, IMAGE_SIZE.height)
  const head = ctx.createLinearGradient(0, 150, 0, 330)
  head.addColorStop(0, "rgba(7,10,20,0.92)")
  head.addColorStop(1, "rgba(7,10,20,0)")
  ctx.fillStyle = head
  ctx.fillRect(0, 0, IMAGE_SIZE.width, 330)
  const bottom = ctx.createLinearGradient(0, 700, 0, 860)
  bottom.addColorStop(0, "rgba(7,10,20,0)")
  bottom.addColorStop(1, COLORS.sky)
  ctx.fillStyle = bottom
  ctx.fillRect(0, 700, IMAGE_SIZE.width, 160)
  ctx.fillStyle = COLORS.sky
  ctx.fillRect(0, 860, IMAGE_SIZE.width, IMAGE_SIZE.height - 860)

  text(ctx, `My ${scene.year}`, 64, 150, { size: 124, family: assets.fonts.display, weight: 700 })
  text(ctx, scene.pilot ? `Flight plans by ${scene.pilot}` : "Every flight I planned", 64, 212, {
    size: 36,
    family: assets.fonts.body,
    color: COLORS.muted,
    maxWidth: 950,
  })

  const rows = totals(scene)
  const top = scene.hubs[0]?.hub
  if (top) rows.push([top.airport.code, `busiest airport, ${top.departures + top.arrivals} ${plural(top.departures + top.arrivals, "movement")}`])
  const perColumn = Math.ceil(rows.length / 2)
  rows.forEach(([value, label], i) => {
    const x = i < perColumn ? 64 : 570
    const y = 880 + (i % perColumn) * (perColumn > 3 ? 92 : 112)
    text(ctx, value, x, y, { size: 54, family: assets.fonts.display, weight: 600, maxWidth: 446 })
    text(ctx, label, x, y + 32, { size: 24, family: assets.fonts.body, color: COLORS.muted, maxWidth: 446 })
  })
  altitudeLegend(ctx, assets, 64, 1250, 300)
  brand(ctx, assets, 1016, 1272, 64, "right")
}
