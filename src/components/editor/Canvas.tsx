import { useCallback, useMemo, useRef, useState } from 'react'
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  useReactFlow,
} from '@xyflow/react'
import clsx from 'clsx'
import { useNavigate } from 'react-router-dom'
import { useDiagramStore } from '@/store/diagramStore'
import { nodeTypes } from '@/components/nodes'
import { createNodeFromType } from '@/lib/createNode'
import { computePathHighlight } from '@/lib/pathHighlight'
import { NodeTooltip } from '@/components/editor/NodeTooltip'
import { LayerFilter } from '@/components/editor/LayerFilter'
import type { DiagramEdge, DiagramNode } from '@/types/diagram'

export function Canvas() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const { screenToFlowPosition } = useReactFlow()
  const navigate = useNavigate()

  const nodes = useDiagramStore((s) => s.nodes)
  const edges = useDiagramStore((s) => s.edges)
  const onNodesChange = useDiagramStore((s) => s.onNodesChange)
  const onEdgesChange = useDiagramStore((s) => s.onEdgesChange)
  const onConnect = useDiagramStore((s) => s.onConnect)
  const hiddenLayers = useDiagramStore((s) => s.hiddenLayers)
  const highlightedNodeIds = useDiagramStore((s) => s.highlightedNodeIds)
  const highlightedEdgeIds = useDiagramStore((s) => s.highlightedEdgeIds)
  const setSelectedNodeId = useDiagramStore((s) => s.setSelectedNodeId)
  const setHighlight = useDiagramStore((s) => s.setHighlight)
  const clearHighlight = useDiagramStore((s) => s.clearHighlight)
  const addNode = useDiagramStore((s) => s.addNode)

  const [hover, setHover] = useState<{
    node: DiagramNode
    x: number
    y: number
  } | null>(null)

  const renderedNodes: DiagramNode[] = useMemo(() => {
    const dimAny = highlightedNodeIds.size > 0
    return nodes.map((n) => {
      const hidden = hiddenLayers.has(n.data.layer)
      const isHighlighted = highlightedNodeIds.has(n.id)
      const className = clsx(
        dimAny && !isHighlighted && 'dimmed',
        isHighlighted && 'path-highlighted',
      )
      return { ...n, hidden, className }
    })
  }, [nodes, hiddenLayers, highlightedNodeIds])

  const renderedEdges: DiagramEdge[] = useMemo(() => {
    const dimAny = highlightedEdgeIds.size > 0
    return edges.map((e) => {
      const isHighlighted = highlightedEdgeIds.has(e.id)
      const className = clsx(
        dimAny && !isHighlighted && 'dimmed',
        isHighlighted && 'path-highlighted',
      )
      return { ...e, className }
    })
  }, [edges, highlightedEdgeIds])

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()
      const type = event.dataTransfer.getData('application/reactflow')
      if (!type) return
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      })
      const node = createNodeFromType(type, position)
      if (node) addNode(node)
    },
    [addNode, screenToFlowPosition],
  )

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: DiagramNode) => {
      setSelectedNodeId(node.id)
      const { nodeIds, edgeIds } = computePathHighlight(node.id, nodes, edges)
      setHighlight(nodeIds, edgeIds)
    },
    [nodes, edges, setSelectedNodeId, setHighlight],
  )

  const handleNodeMouseEnter = useCallback(
    (event: React.MouseEvent, node: DiagramNode) => {
      const rect = wrapperRef.current?.getBoundingClientRect()
      setHover({
        node,
        x: event.clientX - (rect?.left ?? 0),
        y: event.clientY - (rect?.top ?? 0),
      })
    },
    [],
  )

  const handleNodeMouseMove = useCallback(
    (event: React.MouseEvent, node: DiagramNode) => {
      const rect = wrapperRef.current?.getBoundingClientRect()
      setHover({
        node,
        x: event.clientX - (rect?.left ?? 0),
        y: event.clientY - (rect?.top ?? 0),
      })
    },
    [],
  )

  const handleNodeMouseLeave = useCallback(() => setHover(null), [])

  const handleNodeDoubleClick = useCallback(
    (_: React.MouseEvent, node: DiagramNode) => {
      if (node.data.subFlowId) {
        navigate(`/diagrams/${node.data.subFlowId}`)
      }
    },
    [navigate],
  )

  return (
    <div ref={wrapperRef} className="relative h-full w-full">
      <ReactFlow
        nodes={renderedNodes}
        edges={renderedEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        deleteKeyCode={null}
        multiSelectionKeyCode={['Meta', 'Control']}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onNodeClick={handleNodeClick}
        onNodeDoubleClick={handleNodeDoubleClick}
        onNodeMouseEnter={handleNodeMouseEnter}
        onNodeMouseMove={handleNodeMouseMove}
        onNodeMouseLeave={handleNodeMouseLeave}
        onPaneClick={() => {
          setSelectedNodeId(null)
          clearHighlight()
        }}
        fitView
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
        <Controls />
        <MiniMap pannable zoomable />
        <LayerFilter />
      </ReactFlow>
      {hover && <NodeTooltip node={hover.node} x={hover.x} y={hover.y} />}
    </div>
  )
}
