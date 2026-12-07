import { copy } from "@/lib/copy"
import { drawFrame, drawImageCard, IMAGE_SIZE, VIDEO_SIZE, type ReviewAssets } from "./render"
import { HUB_S, INTRO_AND_WORLD_S, type ReviewScene } from "./scene"
import { fill } from "./text"

export interface StillSpec {
  key: string
  label: string
  width: number
  height: number
  paint: (ctx: CanvasRenderingContext2D, assets: ReviewAssets) => void
}

// Ready-made images, taken from the video itself so they match it: the stats card, the map with every flight plan
// (the end of the world scene, once the last route is drawn), and one image per airport of the close-ups (with most of
// its departures and arrivals on the screen).
export function stillSpecs(scene: ReviewScene): StillSpec[] {
  const words = copy.review
  const frame = (time: number) => (ctx: CanvasRenderingContext2D, assets: ReviewAssets) => drawFrame(ctx, scene, assets, time)
  return [
    { key: "stats", label: words.stillStats, ...IMAGE_SIZE, paint: (ctx, assets) => drawImageCard(ctx, scene, assets) },
    { key: "world", label: words.stillWorld, ...VIDEO_SIZE, paint: frame(INTRO_AND_WORLD_S - 1.2) },
    ...scene.hubs.map((hub, i) => ({
      key: hub.hub.airport.icao,
      label: fill(words.stillAirport, { airport: hub.hub.airport.icao }),
      ...VIDEO_SIZE,
      paint: frame(INTRO_AND_WORLD_S + i * HUB_S + HUB_S * 0.72),
    })),
  ]
}
