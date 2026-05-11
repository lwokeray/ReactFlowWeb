import { memo } from 'react'
import type { NodeProps } from '@xyflow/react'
import clsx from 'clsx'
import type { DiagramNode } from '@/types/diagram'

function GroupNodeImpl({ data, selected }: NodeProps<DiagramNode>) {
  return (
    <div
      className={clsx(
        'h-full w-full rounded-lg border-2 border-dashed bg-slate-100/40 transition',
        selected ? 'border-blue-500 bg-blue-50/40' : 'border-slate-400',
      )}
    >
      <div
        className={clsx(
          'flex h-8 items-center gap-1.5 rounded-t-md border-b border-dashed px-2 text-[11px] font-semibold uppercase tracking-wide',
          selected
            ? 'border-blue-400 bg-blue-100/80 text-blue-700'
            : 'border-slate-300 bg-white/70 text-slate-500',
        )}
      >
        <span>{data.icon}</span>
        <span className="truncate">{data.label}</span>
      </div>
    </div>
  )
}

export const GroupNode = memo(GroupNodeImpl)
