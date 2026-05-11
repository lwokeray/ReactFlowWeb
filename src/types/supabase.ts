import type { DiagramEdge, DiagramNode } from './diagram'
import type { Viewport } from '@xyflow/react'

export interface DiagramRow {
  id: string
  parent_diagram_id: string | null
  title: string
  description: string | null
  flow_data: {
    nodes: DiagramNode[]
    edges: DiagramEdge[]
    viewport?: Viewport
  }
  thumbnail_url: string | null
  created_at: string
  updated_at: string
}

export type DiagramInsert = Pick<
  DiagramRow,
  'title' | 'description' | 'flow_data' | 'parent_diagram_id'
>

export type DiagramUpdate = Partial<
  Pick<
    DiagramRow,
    'title' | 'description' | 'flow_data' | 'parent_diagram_id' | 'thumbnail_url'
  >
>
