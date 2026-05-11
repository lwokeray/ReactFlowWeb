import type { NodeTypeDefinition } from '@/types/diagram'

/**
 * Single source of truth for all node types in the editor.
 * Phase 1 ships a starter set; Phase 2 expands with real cloud/K8s/MS icons.
 */
export const NODE_TYPES: NodeTypeDefinition[] = [
  // Cloud
  {
    type: 'aws-ec2',
    category: 'cloud',
    layer: 'infrastructure',
    label: 'EC2',
    icon: '☁️',
    description: 'Amazon EC2 compute instance',
    defaultProperties: { region: 'us-east-1', instanceType: 't3.medium' },
  },
  {
    type: 'azure-vm',
    category: 'cloud',
    layer: 'infrastructure',
    label: 'Azure VM',
    icon: '🟦',
    description: 'Azure Virtual Machine',
    defaultProperties: { region: 'eastus', size: 'Standard_D2s_v3' },
  },
  {
    type: 'gcp-compute',
    category: 'cloud',
    layer: 'infrastructure',
    label: 'GCE',
    icon: '🟧',
    description: 'GCP Compute Engine',
    defaultProperties: { zone: 'us-central1-a', machineType: 'e2-medium' },
  },

  // Kubernetes
  {
    type: 'k8s-pod',
    category: 'k8s',
    layer: 'application',
    label: 'Pod',
    icon: '⎈',
    description: 'Kubernetes Pod',
    defaultProperties: { namespace: 'default', replicas: 1 },
  },
  {
    type: 'k8s-service',
    category: 'k8s',
    layer: 'application',
    label: 'Service',
    icon: '🔀',
    description: 'Kubernetes Service',
    defaultProperties: { namespace: 'default', type: 'ClusterIP' },
  },
  {
    type: 'k8s-deployment',
    category: 'k8s',
    layer: 'application',
    label: 'Deployment',
    icon: '🚀',
    description: 'Kubernetes Deployment',
    defaultProperties: { namespace: 'default', replicas: 3 },
  },

  // Container
  {
    type: 'container',
    category: 'container',
    layer: 'application',
    label: 'Container',
    icon: '📦',
    description: 'Docker container',
    defaultProperties: { image: 'nginx:latest', port: 80 },
  },

  // Microservice
  {
    type: 'microservice',
    category: 'microservice',
    layer: 'application',
    label: 'Service',
    icon: '🧩',
    description: 'Microservice',
    defaultProperties: { language: 'TypeScript', framework: 'Node' },
  },

  // AI / MCP
  {
    type: 'ai-agent',
    category: 'ai',
    layer: 'ai',
    label: 'AI Agent',
    icon: '🤖',
    description: 'Autonomous AI Agent',
    defaultProperties: { model: 'claude-opus-4-7', tools: 'web,fs' },
  },
  {
    type: 'mcp-server',
    category: 'ai',
    layer: 'ai',
    label: 'MCP Server',
    icon: '🔌',
    description: 'Model Context Protocol Server',
    defaultProperties: { transport: 'stdio', toolCount: 0 },
  },
  {
    type: 'llm',
    category: 'ai',
    layer: 'ai',
    label: 'LLM',
    icon: '🧠',
    description: 'Large Language Model',
    defaultProperties: { provider: 'Anthropic', model: 'claude-opus-4-7' },
  },

  // M365 / MS Foundry
  {
    type: 'm365-teams',
    category: 'm365',
    layer: 'application',
    label: 'Teams',
    icon: '💬',
    description: 'Microsoft Teams',
    defaultProperties: { tenant: '' },
  },
  {
    type: 'ms-foundry',
    category: 'm365',
    layer: 'ai',
    label: 'MS Foundry',
    icon: '🏭',
    description: 'Microsoft AI Foundry',
    defaultProperties: { project: '' },
  },

  // Group
  {
    type: 'group',
    category: 'group',
    layer: 'group',
    label: 'Group',
    icon: '🗂️',
    description: 'Visual group container',
    defaultProperties: {},
  },
]

export const NODE_TYPES_BY_CATEGORY: Record<string, NodeTypeDefinition[]> =
  NODE_TYPES.reduce(
    (acc, def) => {
      ;(acc[def.category] ??= []).push(def)
      return acc
    },
    {} as Record<string, NodeTypeDefinition[]>,
  )

export function getNodeTypeDefinition(
  type: string,
): NodeTypeDefinition | undefined {
  return NODE_TYPES.find((d) => d.type === type)
}
