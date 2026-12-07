"use client"

import { useEffect, useState } from "react"
import { OutputActions, type Output } from "@/components/review/output-actions"
import { copy } from "@/lib/copy"
import type { ReviewAssets } from "@/lib/review/render"
import type { ReviewScene } from "@/lib/review/scene"
import { stillSpecs } from "@/lib/review/stills"
import { fill } from "@/lib/review/text"

const words = copy.review

interface Still extends Output {
  label: string
  width: number
  height: number
}

// The ready-made images next to the video: drawn once the scene is ready, saved without recording anything.
export function ReviewStills({ scene, assets, fileBase }: { scene: ReviewScene; assets: ReviewAssets; fileBase: string }) {
  const [stills, setStills] = useState<Still[]>([])

  useEffect(() => {
    let cancelled = false
    const made: Still[] = []
    ;(async () => {
      for (const spec of stillSpecs(scene)) {
        const canvas = document.createElement("canvas")
        canvas.width = spec.width
        canvas.height = spec.height
        spec.paint(canvas.getContext("2d")!, assets)
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"))
        if (cancelled) return
        if (!blob) continue
        made.push({ blob, url: URL.createObjectURL(blob), name: `${fileBase}-${spec.key}.png`, label: spec.label, width: spec.width, height: spec.height })
        setStills([...made])
      }
    })()
    // Object URLs hold the file in memory until released.
    return () => {
      cancelled = true
      made.forEach((still) => URL.revokeObjectURL(still.url))
      setStills([])
    }
  }, [scene, assets, fileBase])

  if (stills.length === 0) return null
  return (
    <section aria-labelledby="review-stills" className="flex flex-col gap-3">
      <h2 id="review-stills" className="text-sm font-medium">
        {words.stillsHeading}
      </h2>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {stills.map((still) => (
          <li key={still.name} className="flex flex-col gap-2">
            {/* A blob made in this tab: next/image has nothing to optimise. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={still.url} alt={still.label} width={still.width} height={still.height} className="h-auto w-full rounded-lg border" />
            <span className="text-xs text-muted-foreground">{still.label}</span>
            <div className="flex flex-wrap gap-2">
              <OutputActions output={still} saveLabel={words.save} ariaLabel={fill(words.saveStill, { label: still.label })} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
