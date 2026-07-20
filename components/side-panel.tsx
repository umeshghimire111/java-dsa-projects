"use client"

import { useEffect, useRef } from "react"
import type { Step } from "@/lib/dijkstra"

type Props = {
  startId: string | null
  endId: string | null
  totalDistance: number | null
  hasResult: boolean
  steps: Step[]
  stepIndex: number
}

const LEGEND = [
  { color: "var(--color-node-start)", label: "Start node" },
  { color: "var(--color-node-end)", label: "End node" },
  { color: "var(--color-primary)", label: "Current / visiting" },
  { color: "var(--color-node-visited)", label: "Finalized" },
  { color: "var(--color-node-path)", label: "Shortest path" },
]

export function SidePanel({
  startId,
  endId,
  totalDistance,
  hasResult,
  steps,
  stepIndex,
}: Props) {
  const logRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (logRef.current && stepIndex >= 0) {
      const active = logRef.current.querySelector<HTMLElement>('[data-active="true"]')
      active?.scrollIntoView({ block: "nearest", behavior: "smooth" })
    }
  }, [stepIndex])

  return (
    <div className="flex flex-col gap-4">
      {/* stats */}
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Start" value={startId ?? "—"} accent="var(--color-node-start)" />
        <Stat label="End" value={endId ?? "—"} accent="var(--color-node-end)" />
        <Stat
          label="Distance"
          value={hasResult ? (totalDistance ?? "∞").toString() : "—"}
          accent="var(--color-node-path)"
        />
      </div>

      {/* legend */}
      <div className="rounded-lg border border-border bg-surface-muted/30 p-3">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Legend
        </h3>
        <ul className="grid grid-cols-1 gap-1.5">
          {LEGEND.map((l) => (
            <li key={l.label} className="flex items-center gap-2 text-sm">
              <span
                className="h-3.5 w-3.5 shrink-0 rounded-full border border-border"
                style={{ background: l.color }}
              />
              <span className="text-foreground">{l.label}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* step log */}
      <div className="flex min-h-0 flex-1 flex-col rounded-lg border border-border bg-surface-muted/30 p-3">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Execution Log
        </h3>
        <div ref={logRef} className="flex flex-col gap-1.5 overflow-y-auto pr-1" style={{ maxHeight: 260 }}>
          {steps.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Set a start and end node, then run the algorithm to trace each step.
            </p>
          )}
          {steps.map((s, i) => {
            const isActive = i === stepIndex
            const isPast = i < stepIndex
            return (
              <div
                key={i}
                data-active={isActive}
                className={`rounded-md border px-2.5 py-1.5 text-xs leading-snug transition-colors ${
                  isActive
                    ? "border-primary bg-primary/10 text-foreground"
                    : isPast
                      ? "border-transparent bg-surface/60 text-muted-foreground"
                      : "border-transparent bg-surface/30 text-muted-foreground/70"
                }`}
              >
                <span className="mr-1.5 font-mono text-[10px] text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {s.message}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface-muted/30 p-3">
      <div className="flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full" style={{ background: accent }} />
        <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </span>
      </div>
      <p className="mt-1 truncate font-mono text-lg font-semibold text-foreground">{value}</p>
    </div>
  )
}
