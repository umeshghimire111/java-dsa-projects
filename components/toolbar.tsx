"use client"

import type { Mode } from "./visualizer"

type Props = {
  mode: Mode
  onModeChange: (m: Mode) => void
}

const MODES: { id: Mode; label: string; hint: string; icon: React.ReactNode }[] = [
  {
    id: "add",
    label: "Add Node",
    hint: "Click empty canvas",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v8M8 12h8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "connect",
    label: "Connect",
    hint: "Pick two nodes",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="2">
        <circle cx="6" cy="6" r="3" />
        <circle cx="18" cy="18" r="3" />
        <path d="M8.5 8.5l7 7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "start",
    label: "Set Start",
    hint: "Pick source node",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="2">
        <path d="M5 3l14 9-14 9V3z" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "end",
    label: "Set End",
    hint: "Pick target node",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="2">
        <path d="M6 4v16M6 4h12l-3 4 3 4H6" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "move",
    label: "Move",
    hint: "Drag nodes around",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="2">
        <path
          d="M12 2v20M2 12h20M12 2l-3 3M12 2l3 3M12 22l-3-3M12 22l3-3M2 12l3-3M2 12l3 3M22 12l-3-3M22 12l-3 3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
]

export function Toolbar({ mode, onModeChange }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
      {MODES.map((m) => {
        const active = mode === m.id
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => onModeChange(m.id)}
            aria-pressed={active}
            className={`flex items-center gap-3 rounded-md border px-3 py-2.5 text-left transition-colors ${
              active
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-surface-muted/40 text-foreground hover:border-primary/50 hover:bg-surface-muted"
            }`}
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${
                active ? "bg-primary text-primary-foreground" : "bg-surface text-muted-foreground"
              }`}
            >
              {m.icon}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium leading-tight">{m.label}</span>
              <span className="block truncate text-xs text-muted-foreground">{m.hint}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
