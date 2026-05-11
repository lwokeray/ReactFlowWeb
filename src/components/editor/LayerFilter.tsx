import { useMemo } from 'react'
import { Panel } from '@xyflow/react'
import clsx from 'clsx'
import { useDiagramStore } from '@/store/diagramStore'

const LAYER_META: Record<string, { label: string; icon: string; color: string }> = {
  infrastructure: { label: 'Infrastructure', icon: '🏗️', color: 'bg-sky-500' },
  application: { label: 'Application', icon: '🧩', color: 'bg-violet-500' },
  data: { label: 'Data', icon: '🗄️', color: 'bg-emerald-500' },
  ai: { label: 'AI', icon: '🤖', color: 'bg-fuchsia-500' },
  group: { label: 'Group', icon: '🗂️', color: 'bg-slate-400' },
}

export function LayerFilter() {
  const nodes = useDiagramStore((s) => s.nodes)
  const hiddenLayers = useDiagramStore((s) => s.hiddenLayers)
  const toggleLayer = useDiagramStore((s) => s.toggleLayer)

  const layerCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const n of nodes) {
      counts.set(n.data.layer, (counts.get(n.data.layer) ?? 0) + 1)
    }
    return counts
  }, [nodes])

  const layers = useMemo(
    () =>
      Array.from(layerCounts.keys()).sort((a, b) =>
        a.localeCompare(b),
      ),
    [layerCounts],
  )

  if (layers.length === 0) return null

  return (
    <Panel
      position="top-right"
      className="!m-3 rounded-md border border-slate-200 bg-white/95 shadow-md backdrop-blur"
    >
      <div className="border-b border-slate-200 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
        Layers
      </div>
      <div className="space-y-0.5 p-1.5">
        {layers.map((layer) => {
          const meta = LAYER_META[layer] ?? {
            label: layer,
            icon: '·',
            color: 'bg-slate-400',
          }
          const isHidden = hiddenLayers.has(layer)
          const count = layerCounts.get(layer) ?? 0
          return (
            <button
              key={layer}
              type="button"
              onClick={() => toggleLayer(layer)}
              className={clsx(
                'flex w-full items-center gap-2 rounded px-2 py-1 text-left text-xs transition',
                isHidden
                  ? 'text-slate-400 hover:bg-slate-50'
                  : 'text-slate-700 hover:bg-blue-50',
              )}
              title={isHidden ? 'Click to show' : 'Click to hide'}
            >
              <span
                className={clsx(
                  'h-2 w-2 shrink-0 rounded-full',
                  meta.color,
                  isHidden && 'opacity-30',
                )}
              />
              <span className="text-sm leading-none">{meta.icon}</span>
              <span className="min-w-0 flex-1 truncate font-medium">
                {meta.label}
              </span>
              <span
                className={clsx(
                  'shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                  isHidden
                    ? 'bg-slate-100 text-slate-400'
                    : 'bg-slate-100 text-slate-600',
                )}
              >
                {count}
              </span>
              <span
                className={clsx(
                  'shrink-0 text-xs',
                  isHidden ? 'text-slate-300' : 'text-slate-500',
                )}
              >
                {isHidden ? '◌' : '●'}
              </span>
            </button>
          )
        })}
      </div>
    </Panel>
  )
}
