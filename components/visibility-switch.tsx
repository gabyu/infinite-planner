"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import type { PlanShare, PlanVisibility } from "@/lib/flight-plans"
import { PublishDialog } from "@/components/publish-dialog"
import { HelpTip } from "@/components/editor/help-tip"
import { copy, visibilityCopy } from "@/lib/copy"
import { cn } from "@/lib/utils"
import { sendWithRetry } from "@/lib/flight-plan-save"

interface VisibilitySwitchProps {
  planId: string
  origin: string
  destination: string
  flightNumber: string | null
  share: PlanShare
  // Called with the new state once the server has applied it.
  onShareChange: (share: PlanShare) => void
  // "field": one full-width line (the editor's export block): the label, a (?) that says what the switch does now, and
  // the switch. "inline": just the label and the switch (table rows and the plan page).
  layout?: "field" | "inline"
  // A shorter label where the column already says "Visibility" (the dashboard table).
  short?: boolean
  // The plan comes from an imported or tracker file: publishing needs the declaration (the server also says so if this is wrong).
  requiresDeclaration?: boolean
  disabled?: boolean
  disabledReason?: string
  // The editor, before the plan is exported: the switch only records the wish to publish, which the export carries out.
  pending?: { checked: boolean; onChange: (checked: boolean) => void }
  // Publish this plan now (it has just been exported with the switch on, and the publish dialog confirmed). A new
  // `nonce` asks again.
  publishRequest?: { planId: string; declaration: boolean; nonce: number } | null
  // Called when a publish asked for by `publishRequest` has ended, well or badly (the export waits for it before the download).
  onPublishSettled?: () => void
  className?: string
}

// The visibility of one exported flight plan: a switch between Private (only you) and Public (listed in
// Explore, indexed by search engines, your Discord name and avatar shown). Changes go through
// /api/plans/{id}/visibility, which asks the database function that owns the rules (only the owner, only an
// exported plan) and drops the cached public page. The first time someone goes public they confirm what that means.
export function VisibilitySwitch({
  planId,
  share,
  onShareChange,
  layout = "field",
  short = false,
  requiresDeclaration = false,
  disabled,
  disabledReason,
  pending,
  publishRequest,
  onPublishSettled,
  className,
}: VisibilitySwitchProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [askConsent, setAskConsent] = useState(false)
  // The publish dialog: shown on every publish; the checkbox is in it when the plan needs the declaration.
  const [askPublish, setAskPublish] = useState(false)
  // Whether the declaration was ticked in the dialog that is being confirmed (kept for the consent retry).
  const [declarationGiven, setDeclarationGiven] = useState(false)
  const [serverWantsDeclaration, setServerWantsDeclaration] = useState(false)

  const isPublic = share.visibility === "public"

  async function choose(visibility: PlanVisibility, declaration = false) {
    setBusy(true)
    setError(null)
    try {
      // A request that gets no answer (Safari drops requests pending when a download starts) is sent once more:
      // setting a visibility twice is harmless, the database function skips what is already done.
      const response = await sendWithRetry(() =>
        fetch(`/api/plans/${planId}/visibility`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ visibility, declaration }),
        }),
      )
      const body = await response.json().catch(() => null)
      if (response.status === 409 && body?.code === "consent_required") {
        setAskConsent(true)
        return
      }
      if (response.status === 409 && body?.code === "declaration_required") {
        // The server knows better than the page: ask again, with the checkbox.
        setServerWantsDeclaration(true)
        setAskPublish(true)
        return
      }
      if (!response.ok) {
        setError(body?.error ?? "Couldn't change the visibility. Please try again.")
        return
      }
      onShareChange({ visibility: body.visibility, publicId: body.publicId })
    } catch {
      setError("Couldn't change the visibility. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  async function acceptConsent() {
    setBusy(true)
    const response = await fetch("/api/library/consent", { method: "POST" }).catch(() => null)
    setBusy(false)
    setAskConsent(false)
    if (!response?.ok) return setError("Couldn't save your choice. Please try again.")
    await choose("public", declarationGiven)
  }

  const handled = useRef(0)
  useEffect(() => {
    if (!publishRequest || publishRequest.planId !== planId || handled.current === publishRequest.nonce) return
    handled.current = publishRequest.nonce
    setDeclarationGiven(publishRequest.declaration)
    void choose("public", publishRequest.declaration).finally(() => onPublishSettled?.())
    // `choose` is rebuilt on every render; only a new request matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publishRequest, planId])

  const t = visibilityCopy
  const checked = pending ? pending.checked : isPublic
  const off = !pending && disabled
  const helper = pending
    ? pending.checked
      ? t.helperPending
      : t.helperPrivate
    : off && disabledReason
      ? disabledReason
      : isPublic
        ? t.helperPublic
        : t.helperPrivate

  return (
    <div className={cn(layout === "field" ? "w-full" : "flex flex-wrap items-center gap-2", className)}>
      {/* The label says what turning the switch on does; the switch is always on the right, in the same place. */}
      <div className={cn("flex items-center", layout === "field" ? "min-h-7 gap-1" : "gap-3")}>
        <label htmlFor={`visibility-${planId}`} className="whitespace-nowrap text-sm font-medium">
          {short ? t.labelShort : t.label}
        </label>
        {layout === "field" && (
          <>
            <HelpTip label={`${copy.editor.exportHelp} ${t.label}`}>{helper}</HelpTip>
            <span id={`visibility-help-${planId}`} className="sr-only">
              {helper}
            </span>
          </>
        )}
        <Switch
          id={`visibility-${planId}`}
          className={cn(layout === "field" && "ml-auto")}
          checked={checked}
          disabled={off || busy}
          onCheckedChange={(next) => (pending ? pending.onChange(next) : next ? setAskPublish(true) : choose("private"))}
          aria-describedby={layout === "field" ? `visibility-help-${planId}` : undefined}
        />
      </div>

      {layout === "inline" && disabled && disabledReason && (
        // Where the switch can't be used, the row says why in one line (the field layout has its helper line).
        <p className="basis-full text-xs text-muted-foreground">{disabledReason}</p>
      )}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}

      <PublishDialog
        open={askPublish}
        needsDeclaration={requiresDeclaration || serverWantsDeclaration}
        busy={busy}
        onClose={() => setAskPublish(false)}
        onConfirm={() => {
          const given = requiresDeclaration || serverWantsDeclaration
          setDeclarationGiven(given)
          setAskPublish(false)
          void choose("public", given)
        }}
      />

      <Dialog open={askConsent} onOpenChange={setAskConsent}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Share this flight plan with the community?</DialogTitle>
            <DialogDescription>
              It will show up in Explore for everyone to enjoy, with your Discord name and avatar as its author. You can
              make it private again whenever you like.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:space-x-0">
            <Button variant="outline" onClick={() => setAskConsent(false)} disabled={busy}>
              Not now
            </Button>
            <Button onClick={acceptConsent} disabled={busy}>
              Share it
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
