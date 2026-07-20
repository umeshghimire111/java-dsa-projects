import { Visualizer } from "@/components/visualizer"

export default function Page() {
  return (
    <main className="min-h-dvh bg-background">
      <header className="border-b border-border bg-surface/50 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-4 lg:px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
              <circle cx="5" cy="6" r="2.5" />
              <circle cx="19" cy="6" r="2.5" />
              <circle cx="12" cy="18" r="2.5" />
              <path d="M7 7l3.5 9M17 7l-3.5 9" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <h1 className="text-balance text-lg font-semibold leading-tight text-foreground">
              Dijkstra Algorithm Visualizer
            </h1>
            <p className="text-xs text-muted-foreground">
              Build a weighted graph and watch the shortest path unfold step by step
            </p>
          </div>
        </div>
      </header>
      <Visualizer />
    </main>
  )
}
