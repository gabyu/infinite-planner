"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import type React from "react"
import { Button } from "@/components/ui/button"
import { OutputActions, type Output } from "@/components/review/output-actions"
import { ReviewStills } from "@/components/review/review-stills"
import { copy } from "@/lib/copy"
import { recordCanvas, videoFormat } from "@/lib/review/record"
import { drawFrame, VIDEO_SIZE, type ReviewAssets } from "@/lib/review/render"
import type { ReviewScene } from "@/lib/review/scene"
import { fill } from "@/lib/review/text"

const words = copy.review

// The review's video player, with the video to record and the ready-made images next to it. Everything is drawn and
// recorded in this browser: nothing is uploaded. `fileBase` names the files ("infinite-planner-2026"); `extra` adds buttons to the row.
export function ReviewPlayer({ scene, assets, fileBase, extra }: { scene: ReviewScene; assets: ReviewAssets; fileBase: string; extra?: React.ReactNode }) {
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [recording, setRecording] = useState(false)
  const [video, setVideo] = useState<Output | null>(null)
  const [error, setError] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  const draw = useCallback(
    (at: number) => {
      const ctx = canvasRef.current?.getContext("2d")
      if (ctx) drawFrame(ctx, scene, assets, at)
    },
    [scene, assets],
  )

  // Motion is opt-in for people who asked their system for less of it.
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return () => abortRef.current?.abort()
  }, [])

  useEffect(() => {
    if (!recording) draw(time)
  }, [draw, time, recording])

  useEffect(() => {
    if (!playing) return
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
  }, [playing, scene.duration])

  // A new scene makes the recorded video out of date. Object URLs hold the file in memory until released.
  useEffect(() => {
    setVideo(null)
  }, [scene])
  useEffect(() => () => void (video && URL.revokeObjectURL(video.url)), [video])

  async function makeVideo() {
    const canvas = canvasRef.current
    if (!canvas) return
    setPlaying(false)
    setRecording(true)
    setVideo(null)
    setError(null)
    abortRef.current = new AbortController()
    try {
      const blob = await recordCanvas(canvas, draw, scene.duration, abortRef.current.signal, setTime)
      setVideo({ blob, url: URL.createObjectURL(blob), name: `${fileBase}.${blob.type.includes("mp4") ? "mp4" : "webm"}` })
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : words.videoFailed)
    } finally {
      setRecording(false)
    }
  }

  const unsupported = videoFormat() === null
  const percent = Math.round((time / scene.duration) * 100)

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-start">
      <canvas
        ref={canvasRef}
        width={VIDEO_SIZE.width}
        height={VIDEO_SIZE.height}
        role="img"
        aria-label={fill(words.canvasLabel, { count: scene.summary.flights })}
        className="h-[min(78vh,760px)] w-auto max-w-full shrink-0 self-center rounded-xl border md:self-start"
      />
      <div className="flex min-w-0 max-w-xl flex-1 flex-col gap-6">
        <div className="flex items-center gap-3">
          <Button type="button" size="icon" variant="outline" disabled={recording} aria-label={playing ? words.pause : words.play} onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause /> : <Play />}
          </Button>
          <input
            type="range"
            min={0}
            max={scene.duration}
            step={0.1}
            value={time}
            disabled={recording}
            aria-label={words.position}
            className="min-w-0 flex-1 accent-primary"
            onChange={(event) => {
              setPlaying(false)
              setTime(Number(event.target.value))
            }}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" disabled={recording || unsupported} onClick={makeVideo}>
            {recording ? fill(words.recording, { percent }) : words.makeVideo}
          </Button>
          {recording && (
            <Button type="button" variant="outline" onClick={() => abortRef.current?.abort()}>
              {words.cancel}
            </Button>
          )}
          {extra}
        </div>

        <p role="status" className="text-sm text-muted-foreground">
          {error ?? (recording ? words.recordingHint : unsupported ? words.videoUnsupported : "")}
        </p>

        {video && (
          <figure className="flex flex-col gap-3">
            <video src={video.url} controls playsInline className="w-48 rounded-lg border" />
            <figcaption className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              {fill(words.videoReady, { size: (video.blob.size / 1e6).toFixed(1) })}
              <OutputActions output={video} saveLabel={words.saveVideo} />
            </figcaption>
          </figure>
        )}

        <ReviewStills scene={scene} assets={assets} fileBase={fileBase} />
      </div>
    </div>
  )
}
