import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDiagramStore } from '@/store/diagramStore'
import { createDiagram } from '@/lib/diagrams'
import type { NodeStatus } from '@/types/diagram'

const LAYERS = ['infrastructure', 'application', 'data', 'ai', 'group'] as const
const STATUSES: NodeStatus[] = ['healthy', 'warning', 'error', 'unknown']

function StatusBadge({ status }: { status: NodeStatus }) {
  const map: Record<NodeStatus, string> = {
    healthy: 'bg-emerald-100 text-emerald-700',
    warning: 'bg-amber-100 text-amber-700',
    error: 'bg-rose-100 text-rose-700',
    unknown: 'bg-slate-100 text-slate-600',
  }
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-medium ${map[status]}`}
    >
      {status}
    </span>
  )
}

export function PropertiesPanel() {
  const selectedNodeId = useDiagramStore((s) => s.selectedNodeId)
  const node = useDiagramStore((s) =>
    s.nodes.find((n) => n.id === s.selectedNodeId),
  )
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)
  const [newKey, setNewKey] = useState('')
  const [subBusy, setSubBusy] = useState(false)
  const [subError, setSubError] = useState<string | null>(null)
  const { id: parentDiagramId } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const propEntries = useMemo(
    () => (node ? Object.entries(node.data.properties) : []),
    [node],
  )

  if (!selectedNodeId || !node) {
    return (
      <aside className="flex h-full w-72 shrink-0 flex-col border-l border-slate-200 bg-slate-50">
        <div className="border-b border-slate-200 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Properties
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 text-center text-xs text-slate-500">
          Select a node to view and edit its properties
        </div>
      </aside>
    )
  }

  const updateProperty = (key: string, value: string) => {
    updateNodeData(node.id, {
      properties: { ...node.data.properties, [key]: value },
    })
  }

  const removeProperty = (key: string) => {
    const next = { ...node.data.properties }
    delete next[key]
    updateNodeData(node.id, { properties: next })
  }

  const addProperty = () => {
    const k = newKey.trim()
    if (!k) return
    if (k in node.data.properties) return
    updateNodeData(node.id, {
      properties: { ...node.data.properties, [k]: '' },
    })
    setNewKey('')
  }

  const handleCreateSubDiagram = async () => {
    if (!parentDiagramId) return
    setSubBusy(true)
    setSubError(null)
    try {
      const row = await createDiagram({
        title: `${node.data.label} — sub`,
        parent_diagram_id: parentDiagramId,
        flow_data: { nodes: [], edges: [] },
      })
      updateNodeData(node.id, { subFlowId: row.id })
      navigate(`/diagrams/${row.id}`)
    } catch (e) {
      setSubError(e instanceof Error ? e.message : 'Create failed')
    } finally {
      setSubBusy(false)
    }
  }

  const handleUnlinkSubDiagram = () => {
    updateNodeData(node.id, { subFlowId: undefined })
  }

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-l border-slate-200 bg-slate-50">
      <div className="border-b border-slate-200 p-3">
        <div className="flex items-center justify-between">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Properties
          </div>
          {node.data.status && <StatusBadge status={node.data.status} />}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 text-xs">
        <div className="mb-3 flex items-center gap-2">
          <span className="text-2xl leading-none">{node.data.icon}</span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[10px] font-medium uppercase text-slate-400">
              {node.type}
            </div>
            <div className="truncate text-sm font-semibold text-slate-800">
              {node.data.label}
            </div>
          </div>
        </div>

        <Field label="Label">
          <input
            value={node.data.label}
            onChange={(e) => updateNodeData(node.id, { label: e.target.value })}
            className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs outline-none focus:border-blue-400"
          />
        </Field>

        <Field label="Description">
          <textarea
            value={node.data.description ?? ''}
            onChange={(e) =>
              updateNodeData(node.id, { description: e.target.value })
            }
            rows={2}
            className="w-full resize-none rounded border border-slate-200 bg-white px-2 py-1 text-xs outline-none focus:border-blue-400"
          />
        </Field>

        <Field label="Layer">
          <select
            value={node.data.layer}
            onChange={(e) => updateNodeData(node.id, { layer: e.target.value })}
            className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs outline-none focus:border-blue-400"
          >
            {LAYERS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Status">
          <select
            value={node.data.status ?? 'unknown'}
            onChange={(e) =>
              updateNodeData(node.id, {
                status: e.target.value as NodeStatus,
              })
            }
            className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs outline-none focus:border-blue-400"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>

        <div className="mb-1 mt-4 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Custom properties
          </span>
        </div>

        {propEntries.length === 0 && (
          <div className="rounded border border-dashed border-slate-200 px-2 py-2 text-center text-[11px] text-slate-400">
            No properties
          </div>
        )}

        <div className="space-y-1.5">
          {propEntries.map(([k, v]) => (
            <div key={k} className="flex items-center gap-1">
              <div className="w-24 shrink-0 truncate text-[11px] text-slate-500" title={k}>
                {k}
              </div>
              <input
                value={String(v)}
                onChange={(e) => updateProperty(k, e.target.value)}
                className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs outline-none focus:border-blue-400"
              />
              <button
                type="button"
                onClick={() => removeProperty(k)}
                className="rounded px-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                title="Remove"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-1">
          <input
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addProperty()
              }
            }}
            placeholder="Add property…"
            className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs outline-none focus:border-blue-400"
          />
          <button
            type="button"
            onClick={addProperty}
            disabled={!newKey.trim()}
            className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 transition hover:border-blue-400 hover:text-blue-600 disabled:cursor-not-allowed disabled:text-slate-400"
          >
            Add
          </button>
        </div>

        <div className="mt-5 border-t border-slate-200 pt-3">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Sub-diagram
          </div>
          {node.data.subFlowId ? (
            <div className="space-y-1.5">
              <Link
                to={`/diagrams/${node.data.subFlowId}`}
                className="flex items-center gap-1.5 rounded border border-blue-200 bg-blue-50 px-2 py-1.5 text-xs font-medium text-blue-700 transition hover:bg-blue-100"
              >
                <span>↳</span>
                <span className="truncate">Open sub-diagram</span>
              </Link>
              <button
                type="button"
                onClick={handleUnlinkSubDiagram}
                className="w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-600 transition hover:border-rose-300 hover:text-rose-600"
              >
                Unlink
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleCreateSubDiagram}
              disabled={subBusy || !parentDiagramId}
              className="w-full rounded border border-dashed border-slate-300 bg-white px-2 py-2 text-xs font-medium text-slate-600 transition hover:border-blue-400 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
              title="Create a new diagram and link it to this node"
            >
              {subBusy ? '…' : '+ Create sub-diagram'}
            </button>
          )}
          {subError && (
            <div className="mt-2 rounded bg-rose-50 px-2 py-1 text-[11px] text-rose-700">
              {subError}
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="mb-2 block">
      <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </span>
      {children}
    </label>
  )
}
