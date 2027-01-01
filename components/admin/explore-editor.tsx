"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowDown, ArrowUp } from "lucide-react"
import { RouteArrow } from "@/components/route-arrow"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { MAX_PICKS, addPick, isChanged, movePick, removePick, toPayload, type DraftPick } from "@/lib/explore-draft"

export interface EditorPick extends DraftPick {
  href: string
  origin: string
  destination: string
  flightNumber: string | null
  authorName: string
  live: boolean
}

export interface EditorPlan {
  id: string
  href: string
  origin: string
  destination: string
  flightNumber: string | null
  authorName: string
}

// Both tables of the admin Explore page. Pinning, unpinning, reordering and notes change the screen only;
// Save writes the whole selection at once.
export function ExploreEditor({ initial, plans }: { initial: EditorPick[]; plans: EditorPlan[] }) {
  const router = useRouter()
  const [saved, setSaved] = useState(initial)
  const [draft, setDraft] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState("")
  const changed = isChanged(draft, saved)
  const full = draft.length >= MAX_PICKS
  const pinned = new Set(draft.map((pick) => pick.planId))

  // Reloading or closing the tab would lose the draft.
  useEffect(() => {
    if (!changed) return
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [changed])

  function move(index: number, direction: -1 | 1) {
    const pick = draft[index]
    setDraft((list) => movePick(list, index, direction))
    setAnnouncement(`${pick.origin} to ${pick.destination} moved to position ${index + direction + 1}`)
  }

  function pin(plan: EditorPlan) {
    const { id, ...rest } = plan
    setDraft((list) => addPick(list, { ...rest, planId: id, note: "", live: true }))
  }

  async function save() {
    const sent = draft
    setBusy(true)
    setError(null)
    const response = await fetch("/api/admin/library", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "savePicks", picks: toPayload(sent) }),
    }).catch(() => null)
    setBusy(false)
    if (!response?.ok) {
      const body = await response?.json().catch(() => null)
      setError(body?.error ?? "Couldn't save. Please try again.")
      return
    }
    setSaved(sent)
    setAnnouncement("Saved")
    router.refresh()
  }

  return (
    <>
      <section aria-labelledby="front" className="mb-10">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="front" className="text-sm font-semibold">
            On the front{" "}
            <Badge variant="secondary">
              {draft.length} / {MAX_PICKS}
            </Badge>
          </h2>
          <div className="flex items-center gap-2">
            {error && <span className="text-xs text-destructive">{error}</span>}
            <span className="text-xs text-muted-foreground">{changed ? "Unsaved changes" : "All changes saved"}</span>
            <Button
              size="sm"
              variant="ghost"
              disabled={busy || !changed}
              onClick={() => {
                setDraft(saved)
                setError(null)
              }}
            >
              Discard
            </Button>
            <Button size="sm" disabled={busy || !changed} onClick={save}>
              {busy ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
        <p role="status" className="sr-only">
          {announcement}
        </p>
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Editor&apos;s note</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {draft.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                    Nothing pinned: the front shows the most popular plans. Pin up to {MAX_PICKS} below.
                  </TableCell>
                </TableRow>
              )}
              {draft.map((pick, index) => (
                <TableRow key={pick.planId}>
                  <TableCell className="font-mono text-sm text-muted-foreground">{String(index + 1).padStart(2, "0")}</TableCell>
                  <TableCell>
                    <Link href={pick.href} className="font-mono text-sm">
                      {pick.origin}
                      <RouteArrow />
                      {pick.destination}
                      {pick.flightNumber ? ` ${pick.flightNumber}` : ""}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      by {pick.authorName}
                      {!pick.live && <span className="ml-2 text-destructive">No longer public: it is skipped on the page.</span>}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Input
                      value={pick.note}
                      onChange={(event) => {
                        const note = event.target.value
                        setDraft((list) => list.map((p) => (p.planId === pick.planId ? { ...p, note } : p)))
                      }}
                      disabled={busy}
                      maxLength={160}
                      placeholder="A word from the editor (optional)"
                      aria-label={`Editor's note, ${pick.origin} to ${pick.destination}`}
                      className="h-8 min-w-[16rem]"
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="inline-flex gap-1">
                      <Button size="sm" variant="ghost" disabled={busy || index === 0} onClick={() => move(index, -1)}>
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                        <span className="sr-only">Move up</span>
                      </Button>
                      <Button size="sm" variant="ghost" disabled={busy || index === draft.length - 1} onClick={() => move(index, 1)}>
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                        <span className="sr-only">Move down</span>
                      </Button>
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => setDraft((list) => removePick(list, pick.planId))}>
                        Unpin
                      </Button>
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      <section aria-labelledby="public">
        <h2 id="public" className="mb-3 text-sm font-semibold">
          Public plans
        </h2>
        {full && <p className="mb-3 text-sm text-muted-foreground">The front holds {MAX_PICKS} plans. Unpin one to pin another.</p>}
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Route</TableHead>
                <TableHead className="w-24">Flight</TableHead>
                <TableHead>Author</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plans.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                    Nothing is public yet.
                  </TableCell>
                </TableRow>
              )}
              {plans.map((plan) => (
                <TableRow key={plan.id}>
                  <TableCell className="font-mono text-sm">
                    {plan.origin}
                    <RouteArrow />
                    {plan.destination}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{plan.flightNumber ?? "—"}</TableCell>
                  <TableCell>{plan.authorName}</TableCell>
                  <TableCell className="text-right">
                    {pinned.has(plan.id) ? (
                      <Badge variant="outline">Pinned</Badge>
                    ) : (
                      <Button size="sm" variant="outline" disabled={busy || full} onClick={() => pin(plan)}>
                        {full ? "Front is full" : "Pin to the front"}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </>
  )
}
