"use client"

import { useRef, type PointerEvent as ReactPointerEvent } from "react"
import type { GraphNode, GraphEdge } from "@/lib/dijkstra"
import type { Mode } from "./visualizer"

type CanvasState = {
  distances: Record<string, number>
  visited: Set<string>
  pathNodes: Set<string>
  pathEdges: Set<string>
  currentNode: string | null
  activeEdge: string | null
}

type Props = {
  nodes: GraphNode[]
  edges: GraphEdge[]
  mode: Mode
  startId: string | null
  endId: string | null
  connectSel: string | null
  state: CanvasState
  onCanvasClick: (x: number, y: number) => void
  onNodeClick: (id: string) => void
  onNodeDrag: (id: string, x: number, y: number) => void
}

const R = 20

export function GraphCanvas({
  nodes,
  edges,
  mode,
  startId,
  endId,
  connectSel,
  state,
  onCanvasClick,
  onNodeClick,
  onNodeDrag,
}: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const dragId = useRef<string | null>(null)
  const moved = useRef(false)

  const toLocal = (clientX: number, clientY: number) => {
    const rect = svgRef.current!.getBoundingClientRect()
    return { x: clientX - rect.left, y: clientY - rect.top }
  }

  const handleBackgroundClick = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.target !== svgRef.current) return
    const { x, y } = toLocal(e.clientX, e.clientY)
    onCanvasClick(x, y)
  }

  const handleNodePointerDown = (e: ReactPointerEvent<SVGGElement>, id: string) => {
    e.stopPropagation()
    if (mode === "move") {
      dragId.current = id
      moved.current = false
      ;(e.target as Element).setPointerCapture?.(e.pointerId)
    }
  }

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (mode === "move" && dragId.current) {
      const { x, y } = toLocal(e.clientX, e.clientY)
      moved.current = true
      onNodeDrag(dragId.current, x, y)
    }
  }

  const handleNodePointerUp = (e: ReactPointerEvent<SVGGElement>, id: string) => {
    e.stopPropagation()
    if (mode === "move") {
      dragId.current = null
      if (!moved.current) onNodeClick(id)
      return
    }
    onNodeClick(id)
  }

  const nodeFill = (id: string) => {
    if (id === startId) return "var(--color-node-start)"
    if (id === endId) return "var(--color-node-end)"
    if (state.pathNodes.has(id)) return "var(--color-node-path)"
    if (id === state.currentNode) return "var(--color-primary)"
    if (state.visited.has(id)) return "var(--color-node-visited)"
    return "var(--color-surface-muted)"
  }

  const nodeStroke = (id: string) => {
    if (connectSel === id) return "var(--color-node-path)"
    if (id === state.currentNode) return "var(--color-primary)"
    return "var(--color-border)"
  }

  const isDark = (id: string) =>
    id === startId ||
    id === endId ||
    state.pathNodes.has(id) ||
    id === state.currentNode

  const cursor =
    mode === "add"
      ? "crosshair"
      : mode === "move"
        ? "grab"
        : "pointer"

  return (
    <svg
      ref={svgRef}
      className="h-full w-full touch-none select-none"
      style={{ cursor }}
      onPointerDown={handleBackgroundClick}
      onPointerMove={handlePointerMove}
    >
      <defs>
        <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path
            d="M 28 0 L 0 0 0 28"
            fill="none"
            stroke="var(--color-border)"
            strokeWidth="0.5"
            opacity="0.35"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />

      {/* edges */}
      {edges.map((e) => {
        const s = nodes.find((n) => n.id === e.source)
        const t = nodes.find((n) => n.id === e.target)
        if (!s || !t) return null
        const inPath = state.pathEdges.has(e.id)
        const active = state.activeEdge === e.id
        const mx = (s.x + t.x) / 2
        const my = (s.y + t.y) / 2
        return (
          <g key={e.id}>
            <line
              x1={s.x}
              y1={s.y}
              x2={t.x}
              y2={t.y}
              stroke={
                inPath
                  ? "var(--color-node-path)"
                  : active
                    ? "var(--color-primary)"
                    : "var(--color-border)"
              }
              strokeWidth={inPath ? 4 : active ? 3 : 1.75}
              strokeLinecap="round"
            />
            <g>
              <rect
                x={mx - 12}
                y={my - 11}
                width={24}
                height={20}
                rx={6}
                fill="var(--color-surface)"
                stroke="var(--color-border)"
                strokeWidth="1"
              />
              <text
                x={mx}
                y={my}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="11"
                fontFamily="var(--font-mono)"
                fill="var(--color-foreground)"
              >
                {e.weight}
              </text>
            </g>
          </g>
        )
      })}

      {/* nodes */}
      {nodes.map((n) => {
        const dist = state.distances[n.id]
        const showDist =
          dist !== undefined && dist !== Number.POSITIVE_INFINITY
        return (
          <g
            key={n.id}
            onPointerDown={(e) => handleNodePointerDown(e, n.id)}
            onPointerUp={(e) => handleNodePointerUp(e, n.id)}
            style={{ cursor: mode === "move" ? "grab" : "pointer" }}
          >
            <circle cx={n.x} cy={n.y} r={R} fill={nodeFill(n.id)} stroke={nodeStroke(n.id)} strokeWidth="2.5" />
            <text
              x={n.x}
              y={n.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="13"
              fontWeight="600"
              fontFamily="var(--font-mono)"
              fill={isDark(n.id) ? "var(--color-primary-foreground)" : "var(--color-foreground)"}
            >
              {n.id}
            </text>
            {showDist && (
              <g>
                <rect
                  x={n.x - 16}
                  y={n.y - R - 20}
                  width={32}
                  height={16}
                  rx={5}
                  fill="var(--color-node-path)"
                />
                <text
                  x={n.x}
                  y={n.y - R - 12}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="var(--font-mono)"
                  fill="var(--color-primary-foreground)"
                >
                  {dist}
                </text>
              </g>
            )}
          </g>
        )
      })}

      {nodes.length === 0 && (
        <text
          x="50%"
          y="50%"
          textAnchor="middle"
          fontSize="14"
          fill="var(--color-muted-foreground)"
          fontFamily="var(--font-sans)"
        >
          Select &ldquo;Add Node&rdquo; and click anywhere to start building your graph
        </text>
      )}
    </svg>
  )
}
