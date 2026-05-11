import ELK, { type ElkNode } from 'elkjs/lib/elk.bundled.js'
import type { DiagramEdge, DiagramNode } from '@/types/diagram'

const elk = new ELK()

export type LayoutDirection = 'RIGHT' | 'DOWN' | 'LEFT' | 'UP'

const DEFAULT_NODE_W = 180
const DEFAULT_NODE_H = 64

function nodeSize(n: DiagramNode): { width: number; height: number } {
  return {
    width: (n.measured?.width ?? (n.width as number | undefined)) ?? DEFAULT_NODE_W,
    height:
      (n.measured?.height ?? (n.height as number | undefined)) ?? DEFAULT_NODE_H,
  }
}

/**
 * Run ELK layered layout over the top-level nodes only. Children of group
 * nodes (nodes with `parentId`) keep their existing relative positions —
 * groups themselves are treated as opaque boxes by the layout.
 */
export async function applyLayout(
  nodes: DiagramNode[],
  edges: DiagramEdge[],
  direction: LayoutDirection = 'RIGHT',
): Promise<DiagramNode[]> {
  const topLevel = nodes.filter((n) => !n.parentId)
  if (topLevel.length === 0) return nodes
  const topLevelIds = new Set(topLevel.map((n) => n.id))

  const elkNodes: ElkNode[] = topLevel.map((n) => {
    const { width, height } = nodeSize(n)
    // For group nodes, prefer their explicit style.width/height if larger
    const styleW = (n.style?.width as number | undefined) ?? 0
    const styleH = (n.style?.height as number | undefined) ?? 0
    return {
      id: n.id,
      width: Math.max(width, styleW),
      height: Math.max(height, styleH),
    }
  })

  const elkEdges = edges
    .filter((e) => topLevelIds.has(e.source) && topLevelIds.has(e.target))
    .map((e) => ({
      id: e.id,
      sources: [e.source],
      targets: [e.target],
    }))

  const graph: ElkNode = {
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': direction,
      'elk.spacing.nodeNode': '48',
      'elk.layered.spacing.nodeNodeBetweenLayers': '96',
      'elk.layered.crossingMinimization.semiInteractive': 'true',
      'elk.padding': '[top=24, left=24, bottom=24, right=24]',
    },
    children: elkNodes,
    edges: elkEdges,
  }

  const result = await elk.layout(graph)

  const positions = new Map<string, { x: number; y: number }>()
  for (const c of result.children ?? []) {
    if (c.x !== undefined && c.y !== undefined) {
      positions.set(c.id, { x: c.x, y: c.y })
    }
  }

  return nodes.map((n) => {
    const pos = positions.get(n.id)
    if (!pos) return n
    return { ...n, position: pos }
  })
}
