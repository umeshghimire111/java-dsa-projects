"use client"

type Props = {
  canRun: boolean
  hasResult: boolean
  playing: boolean
  stepIndex: number
  totalSteps: number
  speed: number
  onRun: () => void
  onPlayPause: () => void
  onPrev: () => void
  onNext: () => void
  onSpeedChange: (s: number) => void
}

const SPEEDS = [0.5, 1, 2, 4]

export function PlaybackControls({
  canRun,
  hasResult,
  playing,
  stepIndex,
  totalSteps,
  speed,
  onRun,
  onPlayPause,
  onPrev,
  onNext,
  onSpeedChange,
}: Props) {
  const progress = totalSteps > 0 ? ((stepIndex + 1) / totalSteps) * 100 : 0

  return (
    <div className="border-t border-border bg-surface-muted/30 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onRun}
          disabled={!canRun}
          className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
            <path d="M8 5v14l11-7z" />
          </svg>
          Run Dijkstra
        </button>

        <div className="flex items-center gap-1 rounded-md border border-border bg-surface p-1">
          <IconButton label="Previous step" onClick={onPrev} disabled={!hasResult || stepIndex <= 0}>
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
              <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
            </svg>
          </IconButton>
          <IconButton
            label={playing ? "Pause" : "Play"}
            onClick={onPlayPause}
            disabled={!hasResult}
          >
            {playing ? (
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </IconButton>
          <IconButton
            label="Next step"
            onClick={onNext}
            disabled={!hasResult || stepIndex >= totalSteps - 1}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
              <path d="M16 6h2v12h-2zM6 6l8.5 6L6 18z" />
            </svg>
          </IconButton>
        </div>

        <div className="flex items-center gap-1 rounded-md border border-border bg-surface p-1">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSpeedChange(s)}
              className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                speed === s
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {s}×
            </button>
          ))}
        </div>

        <span className="ml-auto font-mono text-xs text-muted-foreground">
          {hasResult ? `Step ${stepIndex + 1} / ${totalSteps}` : "Idle"}
        </span>
      </div>

      <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-surface">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}

function IconButton({
  children,
  label,
  onClick,
  disabled,
}: {
  children: React.ReactNode
  label: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-8 w-8 items-center justify-center rounded text-foreground transition-colors hover:bg-surface-muted disabled:opacity-30"
    >
      {children}
    </button>
  )
}
