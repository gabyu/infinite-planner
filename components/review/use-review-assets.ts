"use client"

import { useEffect, useState } from "react"
import { loadReviewAssets } from "@/lib/review/assets"
import type { ReviewAssets } from "@/lib/review/render"

export function useReviewAssets() {
  const [assets, setAssets] = useState<ReviewAssets | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let cancelled = false
    loadReviewAssets()
      .then((loaded) => !cancelled && setAssets(loaded))
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
    }
  }, [])
  return { assets, failed }
}
