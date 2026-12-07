"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { recordCanvas, videoFormat } from "@/lib/review/record"
import { drawFrame, drawImageCard, IMAGE_SIZE, VIDEO_SIZE, type ReviewAssets } from "@/lib/review/render"
import { SAMPLE_MEMBERS, sampleFlights, type SampleMember } from "@/lib/review/sample"
import { buildScene, type ReviewOrder } from "@/lib/review/scene"
import type { ReviewAirport, ReviewFlight } from "@/lib/review/summary"

const YEAR = 2026

interface Output {
  url: string
  name: string
  info: string
}

// The fonts and the logo must be ready before the first frame: a canvas does not redraw when they arrive.
async function loadAssets(): Promise<ReviewAssets> {
  const style = getComputedStyle(document.body)
  const family = (name: string) => style.getPropertyValue(name).trim() || "sans-serif"
  const fonts = {
    display: family("--font-funnel-display"),
    body: family("--font-geist-sans"),
  }
  await Promise.all(
    [`700 100px ${fonts.display}`, `600 100px ${fonts.display}`, `400 40px ${fonts.body}`].map((font) => document.fonts.load(font)),
  )
  const logo = new Image()
  logo.src = "/ip_logo.svg"
  await logo.decode()
  return { logo, fonts }
}

type Member = SampleMember | "local"

export function ReviewStudio({ airports, localFlights }: { airports: Record<string, ReviewAirport>; localFlights: ReviewFlight[] }) {
  const [member, setMember] = useState<Member>("two-hubs")
  const [order, setOrder] = useState<ReviewOrder>("chronological")
  const members: [Member, string][] = [
    ...(Object.keys(SAMPLE_MEMBERS) as SampleMember[]).map((key): [Member, string] => [key, SAMPLE_MEMBERS[key].label]),
    ...(localFlights.length > 0 ? [["local", `${localFlights.length} real files on this Mac`] as [Member, string]] : []),
  ]
  const [assets, setAssets] = useState<ReviewAssets | null>(null)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [recording, setRecording] = useState(false)
  const [video, setVideo] = useState<Output | null>(null)
  const [image, setImage] = useState<Output | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [frameCost, setFrameCost] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  const scene = useMemo(
    () => buildScene(member === "local" ? localFlights : sampleFlights(member, airports), airports, YEAR, "Sample pilot", order),
    [member, airports, localFlights, order],
  )

  const draw = useCallback(
    (at: number) => {
      const ctx = canvasRef.current?.getContext("2d")
      if (ctx && assets) drawFrame(ctx, scene, assets, at)
    },
    [scene, assets],
  )

  useEffect(() => {
    loadAssets()
      .then((loaded) => {
        setAssets(loaded)
        setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      })
      .catch(() => setError("Couldn't load the logo and fonts. Reload the page."))
    return () => abortRef.current?.abort()
  }, [])

  useEffect(() => {
    if (!recording) draw(time)
  }, [draw, time, recording])

  useEffect(() => {
    if (!playing || !assets) return
    let frame = 0
    let previous = performance.now()
    const tick = (now: number) => {
      const step = Math.min(0.1, (now - previous) / 1000)
      previous = now
      setTime((t) => (t + step > scene.duration ? 0 : t + step))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, assets, scene])

  // Object URLs hold the whole file in memory until they are released.
  useEffect(() => () => void (video && URL.revokeObjectURL(video.url)), [video])
  useEffect(() => () => void (image && URL.revokeObjectURL(image.url)), [image])

  const chooseOrder = (next: ReviewOrder) => {
    setOrder(next)
    setTime(0)
    setVideo(null)
    setImage(null)
  }

  const choose = (next: Member) => {
    setMember(next)
    setTime(0)
    setVideo(null)
    setImage(null)
    setFrameCost(null)
    setError(null)
  }

  async function makeVideo() {
    const canvas = canvasRef.current
    if (!canvas) return
    setPlaying(false)
    setRecording(true)
    setVideo(null)
    setError(null)
    abortRef.current = new AbortController()
    const started = performance.now()
    try {
      const blob = await recordCanvas(canvas, draw, scene.duration, abortRef.current.signal, setTime)
      const extension = blob.type.includes("mp4") ? "mp4" : "webm"
      setVideo({
        url: URL.createObjectURL(blob),
        name: `infinite-planner-${YEAR}-${member}.${extension}`,
        info: `${blob.type}, ${(blob.size / 1e6).toFixed(1)} MB, recorded in ${((performance.now() - started) / 1000).toFixed(0)} s`,
      })
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "The video could not be made.")
    } finally {
      setRecording(false)
    }
  }

  function makeImage() {
    if (!assets) return
    const canvas = document.createElement("canvas")
    canvas.width = IMAGE_SIZE.width
    canvas.height = IMAGE_SIZE.height
    drawImageCard(canvas.getContext("2d")!, scene, assets)
    canvas.toBlob((blob) => {
      if (!blob) return setError("The image could not be made.")
      setImage({
        url: URL.createObjectURL(blob),
        name: `infinite-planner-${YEAR}-${member}.png`,
        info: `${IMAGE_SIZE.width} x ${IMAGE_SIZE.height} PNG, ${(blob.size / 1e6).toFixed(1)} MB`,
      })
    }, "image/png")
  }

  // How long one frame takes to draw here, over the whole video: the real cost of rendering in a browser.
  function measure() {
    const costs: number[] = []
    const ctx = canvasRef.current?.getContext("2d")
    if (!ctx || !assets) return
    setPlaying(false)
    for (let at = 0; at < scene.duration; at += 0.25) {
      const started = performance.now()
      drawFrame(ctx, scene, assets, at)
      ctx.getImageData(0, 0, 1, 1)
      costs.push(performance.now() - started)
    }
    drawFrame(ctx, scene, assets, time)
    costs.sort((a, b) => a - b)
    const mean = costs.reduce((a, b) => a + b, 0) / costs.length
    setFrameCost(
      `${mean.toFixed(1)} ms per frame on average, ${costs[Math.floor(costs.length * 0.95)].toFixed(1)} ms at the 95th percentile (30 frames a second allows 33 ms)`,
    )
  }

  return (
    <main className="min-h-screen bg-[#070a14] px-4 py-6 text-slate-100">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 md:flex-row md:items-start">
        <canvas
          ref={canvasRef}
          width={VIDEO_SIZE.width}
          height={VIDEO_SIZE.height}
          role="img"
          aria-label={`Animation of ${scene.summary.flights} sample flight plans`}
          className="h-[min(86vh,880px)] w-auto max-w-full self-center rounded-xl border border-white/10 md:self-start"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <div>
            <h1 className="font-display text-2xl font-semibold">2026 review preview</h1>
            <p className="mt-1 text-sm text-slate-400">Invented members, or your own flight files. Local prototype, nothing is stored.</p>
          </div>

          <fieldset disabled={recording} className="flex flex-wrap gap-2">
            <legend className="mb-2 text-sm text-slate-400">Member</legend>
            {members.map(([key, label]) => (
              <Button key={key} type="button" size="sm" variant={key === member ? "default" : "secondary"} aria-pressed={key === member} onClick={() => choose(key)}>
                {label}
              </Button>
            ))}
          </fieldset>

          <fieldset disabled={recording} className="flex flex-wrap gap-2">
            <legend className="mb-2 text-sm text-slate-400">Order of the flights</legend>
            {(
              [
                ["chronological", "As created"],
                ["as-given", "As listed"],
              ] as const
            ).map(([key, label]) => (
              <Button key={key} type="button" size="sm" variant={key === order ? "default" : "secondary"} aria-pressed={key === order} onClick={() => chooseOrder(key)}>
                {label}
              </Button>
            ))}
          </fieldset>

          <div className="flex items-center gap-3">
            <Button type="button" size="sm" variant="secondary" disabled={!assets || recording} onClick={() => setPlaying((p) => !p)}>
              {playing ? "Pause" : "Play"}
            </Button>
            <input
              type="range"
              min={0}
              max={scene.duration}
              step={0.1}
              value={time}
              disabled={recording}
              aria-label="Position in the video, seconds"
              className="min-w-0 flex-1 accent-blue-500"
              onChange={(event) => {
                setPlaying(false)
                setTime(Number(event.target.value))
              }}
            />
            <span className="w-24 text-right font-mono text-xs tabular-nums text-slate-400">
              {time.toFixed(1)} / {scene.duration.toFixed(1)} s
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={!assets || recording || !videoFormat()} onClick={makeVideo}>
              {recording ? `Recording, ${Math.round((time / scene.duration) * 100)}%` : "Make video"}
            </Button>
            {recording && (
              <Button type="button" variant="secondary" onClick={() => abortRef.current?.abort()}>
                Cancel
              </Button>
            )}
            <Button type="button" variant="secondary" disabled={!assets || recording} onClick={makeImage}>
              Make image
            </Button>
            <Button type="button" variant="secondary" disabled={!assets || recording} onClick={measure}>
              Measure drawing speed
            </Button>
          </div>

          <p role="status" className="text-sm text-slate-400">
            {error ?? frameCost ?? (assets ? `Video format in this browser: ${videoFormat() ?? "none"}` : "Loading")}
          </p>

          {video && (
            <figure className="flex flex-col gap-2">
              <video src={video.url} controls playsInline className="w-56 rounded-lg border border-white/10" />
              <figcaption className="text-sm text-slate-400">
                {video.info}.{" "}
                <a href={video.url} download={video.name} className="text-blue-400 underline">
                  Save video
                </a>
              </figcaption>
            </figure>
          )}
          {image && (
            <figure className="flex flex-col gap-2">
              {/* A blob made in this tab: next/image has nothing to optimise. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="2026 review still image" width={IMAGE_SIZE.width} height={IMAGE_SIZE.height} className="h-auto w-full max-w-sm rounded-lg border border-white/10" />
              <figcaption className="text-sm text-slate-400">
                {image.info}.{" "}
                <a href={image.url} download={image.name} className="text-blue-400 underline">
                  Save image
                </a>
              </figcaption>
            </figure>
          )}
        </div>
      </div>
    </main>
  )
}
