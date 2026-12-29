"use client"

import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { checkPublicName, isDefaultPublicName } from "@/lib/auth/names"
import { copy } from "@/lib/copy"

export function PublicNameForm({ current }: { current: string }) {
  // A default name is not worth editing: start empty so the pilot types their own.
  const [name, setName] = useState(isDefaultPublicName(current) ? "" : current)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function save(event: FormEvent) {
    event.preventDefault()
    const checked = checkPublicName(name)
    if ("error" in checked) return setError(checked.error)
    setBusy(true)
    setError(null)
    const response = await fetch("/api/account/public-name", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(checked),
    }).catch(() => null)
    // A reload so the header, greeting and avatar initials all pick the name up.
    if (response?.ok) return window.location.reload()
    const body = await response?.json().catch(() => null)
    setError(body?.error ?? copy.auth.nameFailed)
    setBusy(false)
  }

  return (
    <form onSubmit={save} noValidate className="mb-6 max-w-xl rounded-lg border bg-card px-4 py-3">
      <label htmlFor="public-name" className="text-sm font-medium">
        {copy.auth.nameLabel}
      </label>
      <p id="public-name-hint" className="mt-1 text-sm text-muted-foreground">
        {copy.auth.nameHint}
      </p>
      <div className="mt-2 flex gap-2">
        <Input
          id="public-name"
          name="name"
          value={name}
          placeholder={current}
          autoComplete="nickname"
          enterKeyHint="done"
          aria-describedby="public-name-hint public-name-error"
          aria-invalid={error !== null}
          onChange={(event) => {
            setName(event.target.value)
            setError(null)
          }}
          // Enter that only confirms an input-method composition must not submit.
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault()
          }}
        />
        <Button type="submit" disabled={busy}>
          {copy.auth.nameSave}
        </Button>
      </div>
      <p id="public-name-error" role="alert" className="mt-2 text-sm text-destructive empty:hidden">
        {error}
      </p>
    </form>
  )
}
