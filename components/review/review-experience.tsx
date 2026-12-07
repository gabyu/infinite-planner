"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ReviewPlayer } from "@/components/review/review-player"
import { useReviewAssets } from "@/components/review/use-review-assets"
import type { ReviewData } from "@/app/api/review/route"
import { copy } from "@/lib/copy"
import { buildScene } from "@/lib/review/scene"

const words = copy.review

type Load = { state: "loading" } | { state: "failed" } | { state: "ready"; data: ReviewData }

// The signed-in member's review: their exported plans of the year, fetched once, drawn and recorded in this browser.
// `initialData` skips the download: the local preview feeds it a sample member.
export function ReviewExperience({ pilot, initialData }: { pilot: string | null; initialData?: ReviewData }) {
  const [load, setLoad] = useState<Load>(initialData ? { state: "ready", data: initialData } : { state: "loading" })
  const [showName, setShowName] = useState(true)
  const { assets, failed } = useReviewAssets()

  useEffect(() => {
    if (initialData) return
    let cancelled = false
    fetch("/api/review", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: ReviewData) => !cancelled && setLoad({ state: "ready", data }))
      .catch(() => !cancelled && setLoad({ state: "failed" }))
    return () => {
      cancelled = true
    }
  }, [initialData])

  const data = load.state === "ready" ? load.data : null
  const name = showName ? pilot : null
  const scene = useMemo(() => (data && data.flights.length > 0 ? buildScene(data.flights, data.airports, data.year, name) : null), [data, name])

  if (load.state === "failed" || failed) return <p className="text-sm text-muted-foreground">{words.loadError}</p>
  if (load.state === "loading" || !assets) return <div role="status" aria-label={words.loading} className="aspect-[9/16] h-[min(78vh,760px)] animate-pulse rounded-xl bg-muted" />

  if (!scene)
    return (
      <div className="flex max-w-xl flex-col items-start rounded-lg border bg-card px-6 py-8">
        <h2 className="text-sm font-medium">{words.emptyTitle}</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{words.emptyBody}</p>
        <Button asChild className="mt-5">
          <Link href="/convert" className="no-underline">
            {words.emptyAction}
          </Link>
        </Button>
      </div>
    )

  return (
    <ReviewPlayer
      scene={scene}
      assets={assets}
      fileBase={`infinite-planner-${scene.year}`}
      extra={
        pilot ? (
          <label className="flex h-[var(--control-h)] items-center gap-2 text-sm">
            <input type="checkbox" checked={showName} onChange={(event) => setShowName(event.target.checked)} className="h-4 w-4 accent-primary" />
            {words.showName}
          </label>
        ) : null
      }
    />
  )
}
