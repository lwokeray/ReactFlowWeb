import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import clsx from 'clsx'
import type { DiagramNode, NodeStatus } from '@/types/diagram'

const statusColor: Record<NodeStatus, string> = {
  healthy: 'bg-emerald-500',
  warning: 'bg-amber-500',
  error: 'bg-rose-500',
  unknown: 'bg-slate-400',
}

const categoryAccent: Record<string, string> = {
  cloud: 'border-sky-400',
  k8s: 'border-blue-500',
  container: 'border-cyan-500',
  microservice: 'border-violet-500',
  ai: 'border-fuchsia-500',
  m365: 'border-indigo-500',
  group: 'border-slate-400',
}

function BaseNodeImpl({ data, selected }: NodeProps<DiagramNode>) {
  const accent = categoryAccent[data.category] ?? 'border-slate-400'

  return (
    <div
      className={clsx(
        'group relative min-w-[160px] rounded-lg border-2 bg-white px-3 py-2 shadow-sm transition',
        accent,
        selected && 'ring-2 ring-blue-500 ring-offset-1',
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !border-slate-300 !bg-white"
      />

      <div className="flex items-center gap-2">
        <span className="text-xl leading-none">{data.icon}</span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-slate-800">
            {data.label}
          </div>
          {data.description && (
            <div className="truncate text-[11px] text-slate-500">
              {data.description}
            </div>
          )}
        </div>
        {data.status && (
          <span
            className={clsx(
              'h-2 w-2 shrink-0 rounded-full',
              statusColor[data.status],
            )}
            title={data.status}
          />
        )}
      </div>

      {data.subFlowId && (
        <div className="mt-1 text-[10px] font-medium text-blue-600">
          Double-click to drill in ↳
        </div>
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border-slate-300 !bg-white"
      />
    </div>
  )
}

export const BaseNode = memo(BaseNodeImpl)
