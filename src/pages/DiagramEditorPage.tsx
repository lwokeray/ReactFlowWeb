import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ReactFlowProvider } from '@xyflow/react'
import { Canvas } from '@/components/editor/Canvas'
import { Sidebar } from '@/components/editor/Sidebar'
import { Toolbar } from '@/components/editor/Toolbar'
import { PropertiesPanel } from '@/components/editor/PropertiesPanel'
import { useDiagramStore } from '@/store/diagramStore'
import { useShortcuts } from '@/hooks/useShortcuts'
import { useAutoSave } from '@/hooks/useAutoSave'
import { getDiagram, getDiagramAncestry, updateDiagram } from '@/lib/diagrams'
import { Breadcrumb } from '@/components/editor/Breadcrumb'
import type { DiagramRow } from '@/types/supabase'

function SaveIndicator({ status }: { status: ReturnType<typeof useAutoSave>['status'] }) {
  const map: Record<typeof status, { label: string; color: string }> = {
    idle: { label: '·', color: 'text-slate-400' },
    pending: { label: 'Editing…', color: 'text-slate-500' },
    saving: { label: 'Saving…', color: 'text-blue-600' },
    saved: { label: 'Saved', color: 'text-emerald-600' },
    error: { label: 'Save failed', color: 'text-rose-600' },
  }
  const m = map[status]
  return <span className={`text-[11px] ${m.color}`}>● {m.label}</span>
}

export function DiagramEditorPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const setNodes = useDiagramStore((s) => s.setNodes)
  const setEdges = useDiagramStore((s) => s.setEdges)

  const [diagram, setDiagram] = useState<DiagramRow | null>(null)
  const [ancestry, setAncestry] = useState<DiagramRow[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const [titleDraft, setTitleDraft] = useState('')

  useShortcuts()
  const save = useAutoSave(id ?? null, { enabled: Boolean(id) })

  // Load diagram + ancestry chain (for breadcrumb)
  useEffect(() => {
    if (!id) return
    let cancelled = false
    setDiagram(null)
    setAncestry([])
    setLoadError(null)
    Promise.all([getDiagram(id), getDiagramAncestry(id)])
      .then(([row, chain]) => {
        if (cancelled) return
        if (!row) {
          setLoadError('Diagram not found')
          return
        }
        setDiagram(row)
        setAncestry(chain)
        setTitleDraft(row.title)
        setNodes(row.flow_data?.nodes ?? [])
        setEdges(row.flow_data?.edges ?? [])
        // Make sure the load doesn't appear in undo history
        useDiagramStore.temporal.getState().clear()
      })
      .catch((e) =>
        !cancelled && setLoadError(e instanceof Error ? e.message : 'Load failed'),
      )
    return () => {
      cancelled = true
    }
  }, [id, setNodes, setEdges])

  if (loadError) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 text-sm text-slate-600">
        <div className="rounded bg-rose-50 px-3 py-2 text-rose-700">
          {loadError}
        </div>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="text-blue-600 hover:underline"
        >
          ← Back to diagrams
        </button>
      </div>
    )
  }

  if (!diagram) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-slate-500">
        Loading diagram…
      </div>
    )
  }

  const commitTitle = async () => {
    const t = titleDraft.trim() || 'Untitled diagram'
    if (t === diagram.title) return
    try {
      const updated = await updateDiagram(diagram.id, { title: t })
      setDiagram(updated)
      setAncestry((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p)),
      )
    } catch {
      setTitleDraft(diagram.title)
    }
  }

  return (
    <div className="flex h-screen w-screen flex-col bg-slate-50">
      <header className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Link to="/" className="text-lg" title="All diagrams">🧭</Link>
          <Link
            to="/"
            className="shrink-0 text-xs text-slate-500 hover:text-blue-600"
          >
            ← All
          </Link>
          {ancestry.length > 1 && (
            <>
              <span className="shrink-0 text-slate-300">·</span>
              <Breadcrumb ancestry={ancestry} currentId={diagram.id} />
              <span className="shrink-0 text-slate-300">/</span>
            </>
          )}
          <input
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
            }}
            className="min-w-0 flex-1 truncate rounded px-2 py-1 text-sm font-semibold text-slate-800 outline-none hover:bg-slate-50 focus:bg-slate-50 focus:ring-1 focus:ring-blue-400"
          />
        </div>
        <div className="flex shrink-0 items-center gap-3 text-xs text-slate-500">
          <SaveIndicator status={save.status} />
          {save.error && (
            <span className="max-w-xs truncate text-rose-600" title={save.error}>
              {save.error}
            </span>
          )}
        </div>
      </header>
      <ReactFlowProvider>
        <Toolbar />
        <main className="relative flex flex-1 overflow-hidden">
          <Sidebar />
          <div className="relative flex-1">
            <Canvas />
          </div>
          <PropertiesPanel />
        </main>
      </ReactFlowProvider>
    </div>
  )
}
