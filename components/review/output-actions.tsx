"use client"

import { Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { copy } from "@/lib/copy"

export interface Output {
  blob: Blob
  url: string
  name: string
}

const fileOf = (output: Output) => new File([output.blob], output.name, { type: output.blob.type })

// Phones and tablets (a touch screen as the main pointer). On a computer the browser's share sheet is unreliable for
// large files, and Save does the job.
const canShareFile = (output: Output) =>
  typeof navigator !== "undefined" &&
  typeof navigator.canShare === "function" &&
  window.matchMedia("(pointer: coarse)").matches &&
  navigator.canShare({ files: [fileOf(output)] })

async function share(output: Output) {
  try {
    await navigator.share({ files: [fileOf(output)] })
  } catch {
    // Closing the share sheet is not an error.
  }
}

// Save, and Share where the browser can share a file (mostly phones).
export function OutputActions({ output, saveLabel, ariaLabel }: { output: Output; saveLabel: string; ariaLabel?: string }) {
  return (
    <>
      <Button asChild size="sm">
        <a href={output.url} download={output.name} aria-label={ariaLabel}>
          {saveLabel}
        </a>
      </Button>
      {canShareFile(output) && (
        <Button type="button" size="sm" variant="outline" onClick={() => share(output)}>
          <Share2 /> {copy.review.share}
        </Button>
      )}
    </>
  )
}
