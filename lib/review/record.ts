// Records the canvas while the review plays, with the browser's own encoder: nothing is sent to a server.

// Instagram wants H.264 MP4. The levels listed are the ones that allow 1080x1920 at 30 frames a second.
const FORMATS = [
  "video/mp4;codecs=avc1.640028",
  "video/mp4;codecs=avc1.4d0028",
  "video/mp4;codecs=avc1.42002a",
  "video/mp4",
  "video/webm;codecs=vp9",
  "video/webm",
]

export const videoFormat = () =>
  typeof MediaRecorder === "undefined" ? null : (FORMATS.find((type) => MediaRecorder.isTypeSupported(type)) ?? null)

/**
 * Plays `draw` from 0 to `duration` seconds in real time and returns the recording. The tab must stay visible: a
 * hidden tab stops drawing, so hiding it cancels the recording.
 */
export function recordCanvas(
  canvas: HTMLCanvasElement,
  draw: (time: number) => void,
  duration: number,
  signal: AbortSignal,
  onProgress: (time: number) => void,
) {
  const type = videoFormat()
  if (!type || !canvas.captureStream) return Promise.reject(new Error("This browser cannot record video."))

  return new Promise<Blob>((resolve, reject) => {
    const stream = canvas.captureStream(30)
    const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 9_000_000 })
    const chunks: Blob[] = []
    let frame = 0
    let failure: Error | null = null

    const cleanUp = () => {
      cancelAnimationFrame(frame)
      document.removeEventListener("visibilitychange", hidden)
      signal.removeEventListener("abort", aborted)
      stream.getTracks().forEach((track) => track.stop())
    }
    const fail = (error: Error) => {
      failure = error
      cancelAnimationFrame(frame)
      if (recorder.state !== "inactive") recorder.stop()
      else {
        cleanUp()
        reject(error)
      }
    }
    const hidden = () => document.hidden && fail(new Error("Recording stopped because the tab was hidden. Keep it open and try again."))
    const aborted = () => fail(new Error("Recording cancelled."))

    recorder.ondataavailable = (event) => event.data.size > 0 && chunks.push(event.data)
    recorder.onerror = () => fail(new Error("The browser's video encoder failed."))
    recorder.onstop = () => {
      cleanUp()
      if (failure) reject(failure)
      else resolve(new Blob(chunks, { type: recorder.mimeType || type }))
    }
    document.addEventListener("visibilitychange", hidden)
    signal.addEventListener("abort", aborted)

    try {
      draw(0)
      recorder.start(1000)
    } catch (error) {
      cleanUp()
      reject(error instanceof Error ? error : new Error("This browser cannot record video."))
      return
    }
    const started = performance.now()
    const tick = (now: number) => {
      const time = Math.max(0, (now - started) / 1000)
      draw(Math.min(time, duration))
      onProgress(Math.min(time, duration))
      // A short hold on the end card before closing the file.
      if (time < duration + 0.3) frame = requestAnimationFrame(tick)
      else recorder.stop()
    }
    frame = requestAnimationFrame(tick)
  })
}
