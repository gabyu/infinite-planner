"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { ReviewPlayer } from "@/components/review/review-player"
import { useReviewAssets } from "@/components/review/use-review-assets"
import { drawFrame, VIDEO_SIZE, type ReviewAssets } from "@/lib/review/render"
import { SAMPLE_MEMBERS, sampleFlights, type SampleMember } from "@/lib/review/sample"
import { buildScene, type ReviewOrder, type ReviewScene } from "@/lib/review/scene"
import type { ReviewAirport, ReviewFlight } from "@/lib/review/summary"

const YEAR = 2026

type Member = SampleMember | "local"

// How long one frame takes to draw here, over the whole video: the real cost of rendering in a browser.
function measure(scene: ReviewScene, assets: ReviewAssets) {
  const canvas = document.createElement("canvas")
  canvas.width = VIDEO_SIZE.width
  canvas.height = VIDEO_SIZE.height
  const ctx = canvas.getContext("2d")!
  const costs: number[] = []
  for (let at = 0; at < scene.duration; at += 0.25) {
    const started = performance.now()
    drawFrame(ctx, scene, assets, at)
    ctx.getImageData(0, 0, 1, 1)
    costs.push(performance.now() - started)
  }
  costs.sort((a, b) => a - b)
  const mean = costs.reduce((a, b) => a + b, 0) / costs.length
  return `${mean.toFixed(1)} ms per frame on average, ${costs[Math.floor(costs.length * 0.95)].toFixed(1)} ms at the 95th percentile (30 frames a second allows 33 ms)`
}

// Local prototype bench: invented members, or the flight files on this machine, in either order.
export function ReviewStudio({ airports, localFlights }: { airports: Record<string, ReviewAirport>; localFlights: ReviewFlight[] }) {
  const [member, setMember] = useState<Member>("two-hubs")
  const [order, setOrder] = useState<ReviewOrder>("chronological")
  const [speed, setSpeed] = useState<string | null>(null)
  const { assets, failed } = useReviewAssets()
  const members: [Member, string][] = [
    ...(Object.keys(SAMPLE_MEMBERS) as SampleMember[]).map((key): [Member, string] => [key, SAMPLE_MEMBERS[key].label]),
    ...(localFlights.length > 0 ? [["local", `${localFlights.length} real files on this Mac`] as [Member, string]] : []),
  ]

  const scene = useMemo(
    () => buildScene(member === "local" ? localFlights : sampleFlights(member, airports), airports, YEAR, "Sample pilot", order),
    [member, airports, localFlights, order],
  )

  return (
    <main className="min-h-screen bg-background px-4 py-6">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <div>
          <h1 className="font-display text-2xl font-semibold">2026 review preview</h1>
          <p className="mt-1 text-sm text-muted-foreground">Invented members, or your own flight files. Local bench, nothing is stored.</p>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <fieldset className="flex flex-wrap gap-2">
            <legend className="mb-2 text-sm text-muted-foreground">Member</legend>
            {members.map(([key, label]) => (
              <Button key={key} type="button" size="sm" variant={key === member ? "default" : "secondary"} aria-pressed={key === member} onClick={() => (setMember(key), setSpeed(null))}>
                {label}
              </Button>
            ))}
          </fieldset>
          <fieldset className="flex flex-wrap gap-2">
            <legend className="mb-2 text-sm text-muted-foreground">Order of the flights</legend>
            {(
              [
                ["chronological", "As created"],
                ["as-given", "As listed"],
              ] as const
            ).map(([key, label]) => (
              <Button key={key} type="button" size="sm" variant={key === order ? "default" : "secondary"} aria-pressed={key === order} onClick={() => setOrder(key)}>
                {label}
              </Button>
            ))}
          </fieldset>
        </div>
        {failed && <p className="text-sm text-destructive">The logo and fonts did not load.</p>}
        {assets && (
          <ReviewPlayer
            key={member + order}
            scene={scene}
            assets={assets}
            fileBase={`infinite-planner-${YEAR}-${member}`}
            extra={
              <Button type="button" variant="secondary" onClick={() => setSpeed(measure(scene, assets))}>
                Measure drawing speed
              </Button>
            }
          />
        )}
        {speed && <p role="status" className="text-sm text-muted-foreground">{speed}</p>}
      </div>
    </main>
  )
}
