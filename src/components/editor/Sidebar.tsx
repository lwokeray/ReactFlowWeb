import { useState } from 'react'
import clsx from 'clsx'
import { NODE_TYPES_BY_CATEGORY } from '@/lib/nodeRegistry'
import type { NodeTypeDefinition } from '@/types/diagram'

interface CategoryLabel {
  label: string
  icon: string
}

const CATEGORY_LABELS: Record<string, CategoryLabel> = {
  cloud: { label: 'Cloud', icon: '☁️' },
  k8s: { label: 'Kubernetes', icon: '⎈' },
  container: { label: 'Container', icon: '📦' },
  microservice: { label: 'Microservice', icon: '🧩' },
  ai: { label: 'AI / MCP', icon: '🤖' },
  m365: { label: 'Microsoft', icon: '🟦' },
  group: { label: 'Group', icon: '🗂️' },
}

const CATEGORY_ORDER = [
  'ai',
  'cloud',
  'k8s',
  'container',
  'microservice',
  'm365',
  'group',
]

function onDragStart(
  event: React.DragEvent<HTMLDivElement>,
  def: NodeTypeDefinition,
) {
  event.dataTransfer.setData('application/reactflow', def.type)
  event.dataTransfer.effectAllowed = 'move'
}

function NodeChip({ def }: { def: NodeTypeDefinition }) {
  return (
    <div
      role="button"
      draggable
      onDragStart={(e) => onDragStart(e, def)}
      className="flex cursor-grab items-center gap-2 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-left shadow-sm transition hover:border-blue-400 hover:shadow active:cursor-grabbing"
      title={def.description ?? def.label}
    >
      <span className="text-lg leading-none">{def.icon}</span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-xs font-medium text-slate-800">
          {def.label}
        </div>
        <div className="truncate text-[10px] text-slate-500">{def.type}</div>
      </div>
    </div>
  )
}

export function Sidebar() {
  const [search, setSearch] = useState('')
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())

  const toggleCategory = (cat: string) => {
    const next = new Set(collapsed)
    next.has(cat) ? next.delete(cat) : next.add(cat)
    setCollapsed(next)
  }

  const term = search.trim().toLowerCase()

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-slate-200 bg-slate-50">
      <div className="border-b border-slate-200 p-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search nodes…"
          className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs outline-none focus:border-blue-400"
        />
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {CATEGORY_ORDER.map((cat) => {
          const defs = (NODE_TYPES_BY_CATEGORY[cat] ?? []).filter((d) =>
            term
              ? d.label.toLowerCase().includes(term) ||
                d.type.toLowerCase().includes(term) ||
                (d.description?.toLowerCase().includes(term) ?? false)
              : true,
          )
          if (defs.length === 0) return null
          const label = CATEGORY_LABELS[cat]
          const isCollapsed = collapsed.has(cat)
          return (
            <div key={cat} className="mb-3">
              <button
                type="button"
                onClick={() => toggleCategory(cat)}
                className="flex w-full items-center justify-between px-1 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500 hover:text-slate-700"
              >
                <span className="flex items-center gap-1.5">
                  <span>{label?.icon}</span>
                  <span>{label?.label ?? cat}</span>
                </span>
                <span
                  className={clsx(
                    'transition',
                    isCollapsed ? 'rotate-[-90deg]' : 'rotate-0',
                  )}
                >
                  ▾
                </span>
              </button>
              {!isCollapsed && (
                <div className="mt-1 space-y-1">
                  {defs.map((d) => (
                    <NodeChip key={d.type} def={d} />
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
      <div className="border-t border-slate-200 px-3 py-2 text-[10px] text-slate-500">
        Drag any node onto the canvas →
      </div>
    </aside>
  )
}
