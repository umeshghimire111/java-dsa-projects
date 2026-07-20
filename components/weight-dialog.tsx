"use client"

import { useEffect, useRef, useState } from "react"

type Props = {
  open: boolean
  source: string
  target: string
  onConfirm: (weight: number) => void
  onCancel: () => void
}

export function WeightDialog({ open, source, target, onConfirm, onCancel }: Props) {
  const [value, setValue] = useState("1")
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (open) {
      setValue("1")
      requestAnimationFrame(() => inputRef.current?.select())
    }
  }, [open])

  if (!open) return null

  const submit = () => {
    const w = Number(value)
    if (!Number.isFinite(w) || w <= 0) return
    onConfirm(w)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-xs rounded-xl border border-border bg-surface p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-base font-semibold text-foreground">Edge weight</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Connecting{" "}
          <span className="font-mono text-foreground">{source}</span> ↔{" "}
          <span className="font-mono text-foreground">{target}</span>
        </p>
        <input
          ref={inputRef}
          type="number"
          min={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || e.keyCode === 229) return
            if (e.key === "Enter") submit()
            if (e.key === "Escape") onCancel()
          }}
          className="mt-4 w-full rounded-md border border-border bg-surface-muted px-3 py-2 font-mono text-foreground outline-none focus:border-primary"
        />
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-border bg-surface-muted px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-border"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Add edge
          </button>
        </div>
      </div>
    </div>
  )
}
