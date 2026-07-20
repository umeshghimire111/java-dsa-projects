export type GraphNode = {
  id: string
  x: number
  y: number
}

export type GraphEdge = {
  id: string
  source: string
  target: string
  weight: number
}

export type StepKind = "visit" | "relax" | "done" | "nopath"

export type Step = {
  kind: StepKind
  // node currently being finalized/visited
  current?: string
  // edge being relaxed
  edge?: string
  neighbor?: string
  // distance snapshot after this step
  distances: Record<string, number>
  // set of finalized (visited) node ids at this step
  visited: string[]
  message: string
}

export type DijkstraResult = {
  steps: Step[]
  path: string[] // ordered node ids of shortest path
  pathEdges: string[] // edge ids that form the path
  totalDistance: number | null
}

const INF = Number.POSITIVE_INFINITY

export function runDijkstra(
  nodes: GraphNode[],
  edges: GraphEdge[],
  startId: string,
  endId: string,
): DijkstraResult {
  const dist: Record<string, number> = {}
  const prev: Record<string, string | null> = {}
  const visited = new Set<string>()

  // adjacency list (undirected: each edge usable both ways)
  const adj: Record<string, { to: string; weight: number; edgeId: string }[]> = {}
  for (const n of nodes) {
    dist[n.id] = INF
    prev[n.id] = null
    adj[n.id] = []
  }
  for (const e of edges) {
    adj[e.source]?.push({ to: e.target, weight: e.weight, edgeId: e.id })
    adj[e.target]?.push({ to: e.source, weight: e.weight, edgeId: e.id })
  }

  dist[startId] = 0
  const steps: Step[] = []

  const snapshot = (): Record<string, number> => ({ ...dist })

  while (visited.size < nodes.length) {
    // pick unvisited node with smallest distance
    let current: string | null = null
    let best = INF
    for (const n of nodes) {
      if (!visited.has(n.id) && dist[n.id] < best) {
        best = dist[n.id]
        current = n.id
      }
    }

    if (current === null) break // remaining nodes unreachable
    visited.add(current)

    steps.push({
      kind: "visit",
      current,
      distances: snapshot(),
      visited: [...visited],
      message:
        dist[current] === 0
          ? `Start at ${current} (distance 0)`
          : `Finalize ${current} with shortest distance ${dist[current]}`,
    })

    if (current === endId) break

    for (const { to, weight, edgeId } of adj[current]) {
      if (visited.has(to)) continue
      const nd = dist[current] + weight
      if (nd < dist[to]) {
        dist[to] = nd
        prev[to] = current
        steps.push({
          kind: "relax",
          current,
          edge: edgeId,
          neighbor: to,
          distances: snapshot(),
          visited: [...visited],
          message: `Relax ${current} → ${to}: distance updated to ${nd}`,
        })
      }
    }
  }

  // build path
  const path: string[] = []
  const pathEdges: string[] = []
  let total: number | null = null

  if (dist[endId] !== INF) {
    total = dist[endId]
    let cur: string | null = endId
    while (cur) {
      path.unshift(cur)
      const p = prev[cur]
      if (p) {
        const edge = edges.find(
          (e) =>
            (e.source === p && e.target === cur) ||
            (e.target === p && e.source === cur),
        )
        if (edge) pathEdges.unshift(edge.id)
      }
      cur = p
    }
    steps.push({
      kind: "done",
      distances: { ...dist },
      visited: [...visited],
      message: `Shortest path found — total distance ${total}`,
    })
  } else {
    steps.push({
      kind: "nopath",
      distances: { ...dist },
      visited: [...visited],
      message: `No path exists between ${startId} and ${endId}`,
    })
  }

  return { steps, path, pathEdges, totalDistance: total }
}
