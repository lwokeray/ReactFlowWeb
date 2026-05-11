import type { Node, Edge } from '@xyflow/react'

export type NodeCategory =
  | 'cloud'
  | 'k8s'
  | 'container'
  | 'microservice'
  | 'ai'
  | 'm365'
  | 'group'

export type NodeStatus = 'healthy' | 'warning' | 'error' | 'unknown'

export type NodeProperties = Record<string, string | number | boolean>

export interface DiagramNodeData extends Record<string, unknown> {
  label: string
  category: NodeCategory
  /** Path under /icons or inline emoji fallback */
  icon: string
  /** Logical layer for filtering, e.g. infrastructure | application | data | ai */
  layer: string
  description?: string
  properties: NodeProperties
  /** When set, double-click drills into another diagram */
  subFlowId?: string
  status?: NodeStatus
}

export type DiagramNode = Node<DiagramNodeData>
export type DiagramEdge = Edge

export interface DiagramSnapshot {
  nodes: DiagramNode[]
  edges: DiagramEdge[]
  viewport?: { x: number; y: number; zoom: number }
}

export interface NodeTypeDefinition {
  type: string
  category: NodeCategory
  layer: string
  label: string
  icon: string
  defaultProperties: NodeProperties
  description?: string
}
