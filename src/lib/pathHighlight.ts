import type { DiagramEdge, DiagramNode } from '@/types/diagram'

interface HighlightResult {
  nodeIds: Set<string>
  edgeIds: Set<string>
}

/**
 * Given a starting node, BFS along edges in both directions and return
 * the set of all upstream + downstream nodes/edges (inclusive).
 *
 * Used for path highlighting on node click — the caller dims everything
 * outside the returned sets.
 */
export function computePathHighlight(
  startId: string,
  _nodes: DiagramNode[],
  edges: DiagramEdge[],
): HighlightResult {
  const nodeIds = new Set<string>([startId])
  const edgeIds = new Set<string>()

  // Build adjacency in both directions
  const outgoing = new Map<string, DiagramEdge[]>()
  const incoming = new Map<string, DiagramEdge[]>()
  for (const e of edges) {
    if (!outgoing.has(e.source)) outgoing.set(e.source, [])
    outgoing.get(e.source)!.push(e)
    if (!incoming.has(e.target)) incoming.set(e.target, [])
    incoming.get(e.target)!.push(e)
  }

  // Downstream BFS
  const downQueue = [startId]
  while (downQueue.length > 0) {
    const id = downQueue.shift()!
    for (const e of outgoing.get(id) ?? []) {
      edgeIds.add(e.id)
      if (!nodeIds.has(e.target)) {
        nodeIds.add(e.target)
        downQueue.push(e.target)
      }
    }
  }

  // Upstream BFS
  const upQueue = [startId]
  while (upQueue.length > 0) {
    const id = upQueue.shift()!
    for (const e of incoming.get(id) ?? []) {
      edgeIds.add(e.id)
      if (!nodeIds.has(e.source)) {
        nodeIds.add(e.source)
        upQueue.push(e.source)
      }
    }
  }

  return { nodeIds, edgeIds }
}
