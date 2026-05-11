import type { DiagramNode } from '@/types/diagram'

interface Props {
  node: DiagramNode
  x: number
  y: number
}

const STATUS_COLOR: Record<string, string> = {
  healthy: 'text-emerald-600',
  warning: 'text-amber-600',
  error: 'text-rose-600',
  unknown: 'text-slate-500',
}

export function NodeTooltip({ node, x, y }: Props) {
  const propEntries = Object.entries(node.data.properties).slice(0, 6)

  return (
    <div
      className="pointer-events-none absolute z-50 w-64 rounded-md border border-slate-200 bg-white p-2.5 text-xs shadow-lg"
      style={{ left: x + 16, top: y + 16 }}
    >
      <div className="mb-1 flex items-center gap-1.5">
        <span className="text-base leading-none">{node.data.icon}</span>
        <span className="min-w-0 flex-1 truncate font-semibold text-slate-800">
          {node.data.label}
        </span>
        {node.data.status && (
          <span
            className={`text-[10px] font-medium ${
              STATUS_COLOR[node.data.status] ?? 'text-slate-500'
            }`}
          >
            ● {node.data.status}
          </span>
        )}
      </div>
      <div className="text-[10px] uppercase tracking-wide text-slate-400">
        {node.type} · {node.data.layer}
      </div>
      {node.data.description && (
        <div className="mt-1.5 text-[11px] text-slate-600">
          {node.data.description}
        </div>
      )}
      {propEntries.length > 0 && (
        <div className="mt-2 space-y-0.5 border-t border-slate-100 pt-2">
          {propEntries.map(([k, v]) => (
            <div key={k} className="flex items-baseline gap-2 text-[11px]">
              <span className="w-20 shrink-0 truncate text-slate-400">{k}</span>
              <span className="min-w-0 flex-1 truncate font-medium text-slate-700">
                {String(v)}
              </span>
            </div>
          ))}
        </div>
      )}
      {node.data.subFlowId && (
        <div className="mt-2 border-t border-slate-100 pt-1.5 text-[10px] font-medium text-blue-600">
          Double-click to drill in →
        </div>
      )}
    </div>
  )
}
