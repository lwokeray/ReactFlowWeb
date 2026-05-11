import { create } from 'zustand'
import { temporal } from 'zundo'
import { useStore } from 'zustand'
import {
  applyEdgeChanges,
  applyNodeChanges,
  addEdge,
  type Connection,
  type EdgeChange,
  type NodeChange,
} from '@xyflow/react'
import type { DiagramEdge, DiagramNode } from '@/types/diagram'
import { nextNodeId } from '@/lib/createNode'
import { applyLayout, type LayoutDirection } from '@/lib/layout'

interface ClipboardData {
  nodes: DiagramNode[]
  edges: DiagramEdge[]
}

interface DiagramState {
  // Tracked by undo/redo (history)
  nodes: DiagramNode[]
  edges: DiagramEdge[]

  // UI / ephemeral (excluded from history)
  selectedNodeId: string | null
  highlightedNodeIds: Set<string>
  highlightedEdgeIds: Set<string>
  hiddenLayers: Set<string>
  clipboard: ClipboardData | null

  setNodes: (nodes: DiagramNode[]) => void
  setEdges: (edges: DiagramEdge[]) => void
  onNodesChange: (changes: NodeChange<DiagramNode>[]) => void
  onEdgesChange: (changes: EdgeChange<DiagramEdge>[]) => void
  onConnect: (connection: Connection) => void

  addNode: (node: DiagramNode) => void
  updateNodeData: (id: string, data: Partial<DiagramNode['data']>) => void
  deleteSelected: () => void

  copySelection: () => void
  paste: (offset?: { x: number; y: number }) => void

  groupSelection: () => void
  ungroupSelection: () => void

  runAutoLayout: (direction?: LayoutDirection) => Promise<void>

  setSelectedNodeId: (id: string | null) => void
  setHighlight: (nodeIds: Set<string>, edgeIds: Set<string>) => void
  clearHighlight: () => void

  toggleLayer: (layer: string) => void
}

export const useDiagramStore = create<DiagramState>()(
  temporal(
    (set, get) => ({
      nodes: [],
      edges: [],
      selectedNodeId: null,
      highlightedNodeIds: new Set(),
      highlightedEdgeIds: new Set(),
      hiddenLayers: new Set(),
      clipboard: null,

      setNodes: (nodes) => set({ nodes }),
      setEdges: (edges) => set({ edges }),

      onNodesChange: (changes) =>
        set({ nodes: applyNodeChanges(changes, get().nodes) }),

      onEdgesChange: (changes) =>
        set({ edges: applyEdgeChanges(changes, get().edges) }),

      onConnect: (connection) =>
        set({
          edges: addEdge(
            { ...connection, animated: true, type: 'default' },
            get().edges,
          ),
        }),

      addNode: (node) => set({ nodes: [...get().nodes, node] }),

      updateNodeData: (id, data) =>
        set({
          nodes: get().nodes.map((n) =>
            n.id === id ? { ...n, data: { ...n.data, ...data } } : n,
          ),
        }),

      deleteSelected: () => {
        const survivingNodeIds = new Set(
          get()
            .nodes.filter((n) => !n.selected)
            .map((n) => n.id),
        )
        set({
          nodes: get().nodes.filter((n) => !n.selected),
          edges: get().edges.filter(
            (e) =>
              !e.selected &&
              survivingNodeIds.has(e.source) &&
              survivingNodeIds.has(e.target),
          ),
        })
      },

      copySelection: () => {
        const selectedNodes = get().nodes.filter((n) => n.selected)
        if (selectedNodes.length === 0) return
        const ids = new Set(selectedNodes.map((n) => n.id))
        const innerEdges = get().edges.filter(
          (e) => ids.has(e.source) && ids.has(e.target),
        )
        set({
          clipboard: {
            nodes: structuredClone(selectedNodes),
            edges: structuredClone(innerEdges),
          },
        })
      },

      paste: (offset = { x: 24, y: 24 }) => {
        const clip = get().clipboard
        if (!clip || clip.nodes.length === 0) return
        const idMap = new Map<string, string>()
        const newNodes: DiagramNode[] = clip.nodes.map((n) => {
          const newId = nextNodeId(n.data.category)
          idMap.set(n.id, newId)
          return {
            ...n,
            id: newId,
            position: {
              x: n.position.x + offset.x,
              y: n.position.y + offset.y,
            },
            parentId: n.parentId ? (idMap.get(n.parentId) ?? n.parentId) : undefined,
            selected: true,
          }
        })
        const newEdges: DiagramEdge[] = clip.edges.map((e) => ({
          ...e,
          id: `e_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
          source: idMap.get(e.source) ?? e.source,
          target: idMap.get(e.target) ?? e.target,
        }))
        set({
          nodes: [
            ...get().nodes.map((n) => ({ ...n, selected: false })),
            ...newNodes,
          ],
          edges: [...get().edges, ...newEdges],
        })
      },

      groupSelection: () => {
        const selected = get().nodes.filter((n) => n.selected && !n.parentId)
        if (selected.length < 2) return

        const PADDING = 24
        const HEADER = 32
        const xs = selected.map((n) => n.position.x)
        const ys = selected.map((n) => n.position.y)
        const widths = selected.map(
          (n) => (n.measured?.width ?? n.width ?? 160) as number,
        )
        const heights = selected.map(
          (n) => (n.measured?.height ?? n.height ?? 60) as number,
        )

        const minX = Math.min(...xs)
        const minY = Math.min(...ys)
        const maxX = Math.max(...xs.map((x, i) => x + widths[i]))
        const maxY = Math.max(...ys.map((y, i) => y + heights[i]))

        const groupId = nextNodeId('group')
        const groupNode: DiagramNode = {
          id: groupId,
          type: 'group',
          position: { x: minX - PADDING, y: minY - PADDING - HEADER },
          data: {
            label: 'Group',
            category: 'group',
            layer: 'group',
            icon: '🗂️',
            properties: {},
          },
          style: {
            width: maxX - minX + PADDING * 2,
            height: maxY - minY + PADDING * 2 + HEADER,
          },
          selected: false,
        }

        const groupedIds = new Set(selected.map((n) => n.id))
        const updatedNodes = get().nodes.map((n) => {
          if (!groupedIds.has(n.id)) return n
          return {
            ...n,
            parentId: groupId,
            extent: 'parent' as const,
            position: {
              x: n.position.x - (minX - PADDING),
              y: n.position.y - (minY - PADDING - HEADER),
            },
            selected: false,
          }
        })

        // Group nodes must be rendered before their children
        set({ nodes: [groupNode, ...updatedNodes] })
      },

      ungroupSelection: () => {
        const selectedGroups = get().nodes.filter(
          (n) => n.selected && n.type === 'group',
        )
        if (selectedGroups.length === 0) return
        const groupMap = new Map(selectedGroups.map((g) => [g.id, g]))
        const groupIds = new Set(groupMap.keys())

        const updated = get()
          .nodes.filter((n) => !groupIds.has(n.id))
          .map((n) => {
            if (n.parentId && groupMap.has(n.parentId)) {
              const parent = groupMap.get(n.parentId)!
              return {
                ...n,
                parentId: undefined,
                extent: undefined,
                position: {
                  x: n.position.x + parent.position.x,
                  y: n.position.y + parent.position.y,
                },
              }
            }
            return n
          })

        set({ nodes: updated })
      },

      runAutoLayout: async (direction = 'RIGHT') => {
        const laidOut = await applyLayout(get().nodes, get().edges, direction)
        set({ nodes: laidOut })
      },

      setSelectedNodeId: (id) => set({ selectedNodeId: id }),

      setHighlight: (nodeIds, edgeIds) =>
        set({ highlightedNodeIds: nodeIds, highlightedEdgeIds: edgeIds }),

      clearHighlight: () =>
        set({
          highlightedNodeIds: new Set(),
          highlightedEdgeIds: new Set(),
        }),

      toggleLayer: (layer) => {
        const next = new Set(get().hiddenLayers)
        if (next.has(layer)) next.delete(layer)
        else next.add(layer)
        set({ hiddenLayers: next })
      },
    }),
    {
      // Only nodes + edges are tracked in history
      partialize: (state) => ({
        nodes: state.nodes,
        edges: state.edges,
      }),
      limit: 100,
    },
  ),
)

/**
 * Hook over the temporal (undo/redo) store.
 * Use `useTemporalStore((s) => s.undo)` etc.
 */
export const useTemporalStore = <T,>(
  selector: (state: ReturnType<typeof useDiagramStore.temporal.getState>) => T,
): T => useStore(useDiagramStore.temporal, selector)
