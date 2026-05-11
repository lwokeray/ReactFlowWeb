import type { NodeTypes } from '@xyflow/react'
import { BaseNode } from './BaseNode'
import { GroupNode } from './GroupNode'

/**
 * All custom node types share BaseNode for now.
 * Specialized variants (GroupNode etc.) can be added here later.
 */
export const nodeTypes: NodeTypes = {
  'aws-ec2': BaseNode,
  'azure-vm': BaseNode,
  'gcp-compute': BaseNode,
  'k8s-pod': BaseNode,
  'k8s-service': BaseNode,
  'k8s-deployment': BaseNode,
  container: BaseNode,
  microservice: BaseNode,
  'ai-agent': BaseNode,
  'mcp-server': BaseNode,
  llm: BaseNode,
  'm365-teams': BaseNode,
  'ms-foundry': BaseNode,
  group: GroupNode,
}
