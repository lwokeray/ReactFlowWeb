import { getNodeTypeDefinition } from './nodeRegistry'
import type { DiagramNode } from '@/types/diagram'

let nodeCounter = 0
export function nextNodeId(prefix = 'n'): string {
  nodeCounter += 1
  return `${prefix}_${Date.now().toString(36)}_${nodeCounter}`
}

export function createNodeFromType(
  type: string,
  position: { x: number; y: number },
): DiagramNode | null {
  const def = getNodeTypeDefinition(type)
  if (!def) return null
  return {
    id: nextNodeId(def.category),
    type: def.type,
    position,
    data: {
      label: def.label,
      category: def.category,
      layer: def.layer,
      icon: def.icon,
      description: def.description,
      properties: { ...def.defaultProperties },
      status: 'unknown',
    },
  }
}
