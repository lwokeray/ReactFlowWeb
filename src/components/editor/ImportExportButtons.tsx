import { useRef, useState } from 'react'
import clsx from 'clsx'
import { useReactFlow } from '@xyflow/react'
import { useDiagramStore } from '@/store/diagramStore'
import {
  exportJson,
  exportPng,
  exportSvg,
  parseDiagramJson,
} from '@/lib/exportDiagram'

interface BtnProps {
  onClick: () => void
  label: string
  icon: string
  disabled?: boolean
}

function Btn({ onClick, label, icon, disabled }: BtnProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        'flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition',
        disabled
          ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-600',
      )}
      title={label}
    >
      <span>{icon}</span>
      <span>{label}</span>
    </button>
  )
}

export function ImportExportButtons() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState<'png' | 'svg' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const nodes = useDiagramStore((s) => s.nodes)
  const edges = useDiagramStore((s) => s.edges)
  const setNodes = useDiagramStore((s) => s.setNodes)
  const setEdges = useDiagramStore((s) => s.setEdges)
  const { getViewport, setViewport, fitView } = useReactFlow()

  const handleExportJson = () => {
    exportJson({ nodes, edges, viewport: getViewport() })
  }

  const handleExportPng = async () => {
    setBusy('png')
    try {
      await exportPng({ nodes })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'PNG export failed')
    } finally {
      setBusy(null)
    }
  }

  const handleExportSvg = async () => {
    setBusy('svg')
    try {
      await exportSvg({ nodes })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'SVG export failed')
    } finally {
      setBusy(null)
    }
  }

  const handleImport = () => fileRef.current?.click()

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const raw = await file.text()
      const result = parseDiagramJson(raw)
      setNodes(result.nodes)
      setEdges(result.edges)
      // Reset undo history (the import shouldn't be reversible to seed)
      useDiagramStore.temporal.getState().clear()
      requestAnimationFrame(() => {
        if (result.viewport) setViewport(result.viewport, { duration: 200 })
        else fitView({ duration: 200, padding: 0.2 })
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON')
    }
  }

  return (
    <>
      <Btn icon="📂" label="Import" onClick={handleImport} />
      <Btn icon="💾" label="JSON" onClick={handleExportJson} />
      <Btn
        icon="🖼️"
        label={busy === 'png' ? '…' : 'PNG'}
        onClick={handleExportPng}
        disabled={busy !== null}
      />
      <Btn
        icon="🧷"
        label={busy === 'svg' ? '…' : 'SVG'}
        onClick={handleExportSvg}
        disabled={busy !== null}
      />
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleFile}
      />
      {error && (
        <div
          role="alert"
          className="ml-2 max-w-xs truncate rounded bg-rose-50 px-2 py-1 text-[11px] text-rose-700"
          title={error}
          onClick={() => setError(null)}
        >
          {error}
        </div>
      )}
    </>
  )
}
