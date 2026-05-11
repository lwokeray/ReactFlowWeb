import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  createDiagram,
  deleteDiagram,
  listDiagrams,
} from '@/lib/diagrams'
import type { DiagramRow } from '@/types/supabase'

export function DiagramListPage() {
  const navigate = useNavigate()
  const [rows, setRows] = useState<DiagramRow[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    listDiagrams()
      .then((r) => {
        if (cancelled) return
        setRows(r)
        setLoading(false)
      })
      .catch((e) => {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'Load failed')
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-slate-500">
        Loading…
      </div>
    )
  }

  const handleCreate = async () => {
    setBusy(true)
    setError(null)
    try {
      const row = await createDiagram({ title: 'Untitled diagram' })
      navigate(`/diagrams/${row.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Create failed')
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this diagram permanently?')) return
    try {
      await deleteDiagram(id)
      setRows((rs) => rs.filter((r) => r.id !== id))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  return (
    <div className="flex h-screen w-screen flex-col bg-slate-50">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">🧭</span>
          <h1 className="text-sm font-semibold text-slate-800">
            Architecture Visualizer
          </h1>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 overflow-y-auto p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-800">Diagrams</h2>
          <button
            type="button"
            onClick={handleCreate}
            disabled={busy}
            className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700 disabled:bg-blue-400"
          >
            {busy ? '…' : '+ New diagram'}
          </button>
        </div>

        {error && (
          <div className="mb-3 rounded bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}

        {rows.length === 0 ? (
          <div className="rounded border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
            No diagrams yet. Click <span className="font-medium">New diagram</span> to start.
          </div>
        ) : (
          <ul className="space-y-1.5">
            {rows.map((row) => (
              <li
                key={row.id}
                className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2.5 transition hover:border-blue-400"
              >
                <Link
                  to={`/diagrams/${row.id}`}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <span className="text-lg">📐</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-slate-800">
                      {row.title}
                    </div>
                    <div className="truncate text-[11px] text-slate-500">
                      {(row.flow_data?.nodes?.length ?? 0)} nodes ·{' '}
                      {(row.flow_data?.edges?.length ?? 0)} edges · updated{' '}
                      {new Date(row.updated_at).toLocaleString()}
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(row.id)}
                  className="ml-3 shrink-0 rounded px-2 py-1 text-xs text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}
