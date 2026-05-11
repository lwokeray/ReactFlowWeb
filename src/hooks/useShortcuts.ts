import { useHotkeys } from 'react-hotkeys-hook'
import { useDiagramStore, useTemporalStore } from '@/store/diagramStore'

const FORM_TAGS = ['INPUT', 'TEXTAREA', 'SELECT']

function shouldIgnore(e: KeyboardEvent): boolean {
  const target = e.target as HTMLElement | null
  if (!target) return false
  if (FORM_TAGS.includes(target.tagName)) return true
  if (target.isContentEditable) return true
  return false
}

/**
 * Global keyboard shortcuts for the diagram editor.
 * Mounted once at the editor page level.
 */
export function useShortcuts() {
  const undo = useTemporalStore((s) => s.undo)
  const redo = useTemporalStore((s) => s.redo)
  const copySelection = useDiagramStore((s) => s.copySelection)
  const paste = useDiagramStore((s) => s.paste)
  const deleteSelected = useDiagramStore((s) => s.deleteSelected)
  const groupSelection = useDiagramStore((s) => s.groupSelection)
  const ungroupSelection = useDiagramStore((s) => s.ungroupSelection)

  const opts = { preventDefault: true, enableOnContentEditable: false }

  useHotkeys(
    'mod+z',
    (e) => {
      if (shouldIgnore(e)) return
      undo()
    },
    opts,
    [undo],
  )
  useHotkeys(
    ['mod+shift+z', 'mod+y'],
    (e) => {
      if (shouldIgnore(e)) return
      redo()
    },
    opts,
    [redo],
  )
  useHotkeys(
    'mod+c',
    (e) => {
      if (shouldIgnore(e)) return
      copySelection()
    },
    opts,
    [copySelection],
  )
  useHotkeys(
    'mod+v',
    (e) => {
      if (shouldIgnore(e)) return
      paste()
    },
    opts,
    [paste],
  )
  useHotkeys(
    ['delete', 'backspace'],
    (e) => {
      if (shouldIgnore(e)) return
      deleteSelected()
    },
    opts,
    [deleteSelected],
  )
  useHotkeys(
    'mod+g',
    (e) => {
      if (shouldIgnore(e)) return
      groupSelection()
    },
    opts,
    [groupSelection],
  )
  useHotkeys(
    'mod+shift+g',
    (e) => {
      if (shouldIgnore(e)) return
      ungroupSelection()
    },
    opts,
    [ungroupSelection],
  )
}
