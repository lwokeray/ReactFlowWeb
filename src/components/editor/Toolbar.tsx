import clsx from 'clsx'
import { useReactFlow } from '@xyflow/react'
import { useDiagramStore, useTemporalStore } from '@/store/diagramStore'
import { ImportExportButtons } from '@/components/editor/ImportExportButtons'

interface BtnProps {
  onClick: () => void
  disabled?: boolean
  label: string
  shortcut?: string
  icon: string
}

function ToolButton({ onClick, disabled, label, shortcut, icon }: BtnProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={shortcut ? `${label} (${shortcut})` : label}
      className={clsx(
        'flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition',
        disabled
          ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-600',
      )}
    >
      <span>{icon}</span>
      <span>{label}</span>
    </button>
  )
}

const isMac =
  typeof navigator !== 'undefined' && /mac/i.test(navigator.platform)
const MOD = isMac ? '⌘' : 'Ctrl'

export function Toolbar() {
  const undo = useTemporalStore((s) => s.undo)
  const redo = useTemporalStore((s) => s.redo)
  const pastStates = useTemporalStore((s) => s.pastStates)
  const futureStates = useTemporalStore((s) => s.futureStates)

  const copySelection = useDiagramStore((s) => s.copySelection)
  const paste = useDiagramStore((s) => s.paste)
  const groupSelection = useDiagramStore((s) => s.groupSelection)
  const ungroupSelection = useDiagramStore((s) => s.ungroupSelection)
  const deleteSelected = useDiagramStore((s) => s.deleteSelected)
  const clipboard = useDiagramStore((s) => s.clipboard)
  const runAutoLayout = useDiagramStore((s) => s.runAutoLayout)
  const { fitView } = useReactFlow()

  const handleLayout = async (direction: 'RIGHT' | 'DOWN') => {
    await runAutoLayout(direction)
    // Wait for React to flush, then fit
    requestAnimationFrame(() => {
      fitView({ duration: 400, padding: 0.2 })
    })
  }

  const hasPast = pastStates.length > 0
  const hasFuture = futureStates.length > 0

  return (
    <div className="flex items-center gap-1 border-b border-slate-200 bg-white px-3 py-1.5">
      <ToolButton
        icon="↶"
        label="Undo"
        shortcut={`${MOD}+Z`}
        disabled={!hasPast}
        onClick={() => undo()}
      />
      <ToolButton
        icon="↷"
        label="Redo"
        shortcut={`${MOD}+Shift+Z`}
        disabled={!hasFuture}
        onClick={() => redo()}
      />
      <div className="mx-2 h-5 w-px bg-slate-200" />
      <ToolButton
        icon="📋"
        label="Copy"
        shortcut={`${MOD}+C`}
        onClick={copySelection}
      />
      <ToolButton
        icon="📌"
        label="Paste"
        shortcut={`${MOD}+V`}
        disabled={!clipboard}
        onClick={() => paste()}
      />
      <div className="mx-2 h-5 w-px bg-slate-200" />
      <ToolButton
        icon="🗂️"
        label="Group"
        shortcut={`${MOD}+G`}
        onClick={groupSelection}
      />
      <ToolButton
        icon="📤"
        label="Ungroup"
        shortcut={`${MOD}+Shift+G`}
        onClick={ungroupSelection}
      />
      <div className="mx-2 h-5 w-px bg-slate-200" />
      <ToolButton
        icon="🗑️"
        label="Delete"
        shortcut="Del"
        onClick={deleteSelected}
      />
      <div className="mx-2 h-5 w-px bg-slate-200" />
      <ToolButton
        icon="↔️"
        label="Layout LR"
        onClick={() => handleLayout('RIGHT')}
      />
      <ToolButton
        icon="↕️"
        label="Layout TB"
        onClick={() => handleLayout('DOWN')}
      />
      <ToolButton
        icon="🔍"
        label="Fit"
        onClick={() => fitView({ duration: 400, padding: 0.2 })}
      />
      <div className="mx-2 h-5 w-px bg-slate-200" />
      <ImportExportButtons />
    </div>
  )
}
