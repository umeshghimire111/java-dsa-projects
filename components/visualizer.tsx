"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  runDijkstra,
  type DijkstraResult,
  type GraphEdge,
  type GraphNode,
} from "@/lib/dijkstra"
import { GraphCanvas } from "./graph-canvas"
import { Toolbar } from "./toolbar"
import { SidePanel } from "./side-panel"
import { WeightDialog } from "./weight-dialog"
import { PlaybackControls } from "./playback-controls"

export type Mode = "add" | "connect" | "start" | "end" | "move"

const SAMPLE_NODES: GraphNode[] = [
  { id: "A", x: 70, y: 150 },
  { id: "B", x: 210, y: 80 },
  { id: "C", x: 190, y: 280 },
  { id: "D", x: 320, y: 170 },
  { id: "E", x: 320, y: 340 },
  { id: "F", x: 420, y: 250 },
]

const SAMPLE_EDGES: GraphEdge[] = [
  { id: "e1", source: "A", target: "B", weight: 4 },
  { id: "e2", source: "A", target: "C", weight: 2 },
  { id: "e3", source: "B", target: "C", weight: 5 },
  { id: "e4", source: "B", target: "D", weight: 10 },
  { id: "e5", source: "C", target: "E", weight: 3 },
  { id: "e6", source: "D", target: "F", weight: 6 },
  { id: "e7", source: "E", target: "D", weight: 4 },
  { id: "e8", source: "E", target: "F", weight: 8 },
]

let edgeCounter = 100

export function Visualizer() {
  const [nodes, setNodes] = useState<GraphNode[]>(SAMPLE_NODES)
  const [edges, setEdges] = useState<GraphEdge[]>(SAMPLE_EDGES)
  const [mode, setMode] = useState<Mode>("add")
  const [startId, setStartId] = useState<string | null>("A")
  const [endId, setEndId] = useState<string | null>("F")
  const [connectSel, setConnectSel] = useState<string | null>(null)

  const [dialog, setDialog] = useState<{ source: string; target: string } | null>(null)
  const [result, setResult] = useState<DijkstraResult | null>(null)
  const [stepIndex, setStepIndex] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [toast, setToast] = useState<string | null>(null)

  const nodeCounter = useRef(nodes.length)

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 1800)
  }, [])

  const resetRun = useCallback(() => {
    setResult(null)
    setStepIndex(-1)
    setPlaying(false)
  }, [])

  // playback timer
  useEffect(() => {
    if (!playing || !result) return
    if (stepIndex >= result.steps.length - 1) {
      setPlaying(false)
      return
    }
    const t = window.setTimeout(() => setStepIndex((i) => i + 1), 900 / speed)
    return () => window.clearTimeout(t)
  }, [playing, stepIndex, result, speed])

  const nextId = () => {
    nodeCounter.current += 1
    let candidate = ""
    // A, B, ... Z, then N27...
    const n = nodeCounter.current
    if (n <= 26) candidate = String.fromCharCode(64 + n)
    else candidate = "N" + n
    if (nodes.some((x) => x.id === candidate)) candidate = "N" + Date.now().toString().slice(-4)
    return candidate
  }

  const handleCanvasClick = (x: number, y: number) => {
    if (mode !== "add") return
    const id = nextId()
    setNodes((prev) => [...prev, { id, x, y }])
    resetRun()
  }

  const handleNodeClick = (id: string) => {
    switch (mode) {
      case "connect": {
        if (connectSel === null) {
          setConnectSel(id)
        } else if (connectSel === id) {
          setConnectSel(null)
        } else {
          const exists = edges.some(
            (e) =>
              (e.source === connectSel && e.target === id) ||
              (e.target === connectSel && e.source === id),
          )
          if (exists) {
            showToast("Edge already exists")
            setConnectSel(null)
          } else {
            setDialog({ source: connectSel, target: id })
          }
        }
        break
      }
      case "start":
        if (id === endId) return showToast("Start cannot equal end")
        setStartId(id)
        resetRun()
        break
      case "end":
        if (id === startId) return showToast("End cannot equal start")
        setEndId(id)
        resetRun()
        break
      default:
        break
    }
  }

  const handleNodeDrag = (id: string, x: number, y: number) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, x, y } : n)))
  }

  const confirmWeight = (weight: number) => {
    if (!dialog) return
    edgeCounter += 1
    setEdges((prev) => [
      ...prev,
      { id: "e" + edgeCounter, source: dialog.source, target: dialog.target, weight },
    ])
    setDialog(null)
    setConnectSel(null)
    resetRun()
  }

  const changeMode = (m: Mode) => {
    setMode(m)
    setConnectSel(null)
  }

  const run = () => {
    if (!startId || !endId) return showToast("Set both a start and end node")
    const res = runDijkstra(nodes, edges, startId, endId)
    setResult(res)
    setStepIndex(0)
    setPlaying(true)
  }

  const clearGraph = () => {
    setNodes([])
    setEdges([])
    setStartId(null)
    setEndId(null)
    setConnectSel(null)
    nodeCounter.current = 0
    resetRun()
  }

  const loadSample = () => {
    setNodes(SAMPLE_NODES)
    setEdges(SAMPLE_EDGES)
    setStartId("A")
    setEndId("F")
    nodeCounter.current = SAMPLE_NODES.length
    resetRun()
  }

  // derive canvas visual state from current step
  const canvasState = useMemo(() => {
    const step =
      result && stepIndex >= 0 ? result.steps[stepIndex] : null
    const finished =
      result && stepIndex >= result.steps.length - 1 && result.path.length > 0
    return {
      distances: step ? step.distances : {},
      visited: new Set(step ? step.visited : []),
      currentNode: step?.current ?? null,
      activeEdge: step?.edge ?? null,
      pathNodes: new Set(finished ? result!.path : []),
      pathEdges: new Set(finished ? result!.pathEdges : []),
    }
  }, [result, stepIndex])

  return (
    <div className="mx-auto grid max-w-[1400px] gap-4 p-4 lg:h-[calc(100dvh-73px)] lg:grid-cols-[280px_1fr_340px] lg:p-6">
      {/* left: tools */}
      <aside className="flex flex-col gap-4 lg:overflow-y-auto">
        <div>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Build Mode
          </h2>
          <Toolbar mode={mode} onModeChange={changeMode} />
        </div>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={loadSample}
            className="rounded-md border border-border bg-surface-muted/40 px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-muted"
          >
            Load sample graph
          </button>
          <button
            type="button"
            onClick={clearGraph}
            className="rounded-md border border-node-end/40 bg-node-end/10 px-3 py-2 text-sm text-node-end transition-colors hover:bg-node-end/20"
          >
            Clear all
          </button>
        </div>
        {connectSel && (
          <p className="rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-xs text-primary">
            Selected <span className="font-mono">{connectSel}</span> — click another node to connect.
          </p>
        )}
      </aside>

      {/* center: canvas */}
      <section className="flex min-h-[420px] flex-col overflow-hidden rounded-xl border border-border bg-surface lg:min-h-0">
        <div className="flex-1 overflow-hidden">
          <GraphCanvas
            nodes={nodes}
            edges={edges}
            mode={mode}
            startId={startId}
            endId={endId}
            connectSel={connectSel}
            state={canvasState}
            onCanvasClick={handleCanvasClick}
            onNodeClick={handleNodeClick}
            onNodeDrag={handleNodeDrag}
          />
        </div>
        <PlaybackControls
          canRun={nodes.length > 0}
          hasResult={!!result}
          playing={playing}
          stepIndex={stepIndex}
          totalSteps={result?.steps.length ?? 0}
          speed={speed}
          onRun={run}
          onPlayPause={() => setPlaying((p) => !p)}
          onPrev={() => setStepIndex((i) => Math.max(0, i - 1))}
          onNext={() =>
            setStepIndex((i) =>
              Math.min((result?.steps.length ?? 1) - 1, i + 1),
            )
          }
          onSpeedChange={setSpeed}
        />
      </section>

      {/* right: info */}
      <aside className="lg:overflow-y-auto">
        <SidePanel
          startId={startId}
          endId={endId}
          totalDistance={result?.totalDistance ?? null}
          hasResult={!!result}
          steps={result?.steps ?? []}
          stepIndex={stepIndex}
        />
      </aside>

      <WeightDialog
        open={!!dialog}
        source={dialog?.source ?? ""}
        target={dialog?.target ?? ""}
        onConfirm={confirmWeight}
        onCancel={() => {
          setDialog(null)
          setConnectSel(null)
        }}
      />

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-border bg-surface px-4 py-2 text-sm text-foreground shadow-lg">
          {toast}
        </div>
      )}
    </div>
  )
}
