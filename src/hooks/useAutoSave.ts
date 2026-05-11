import { useEffect, useRef, useState } from 'react'
import { useDiagramStore } from '@/store/diagramStore'
import { updateDiagram } from '@/lib/diagrams'

export type SaveStatus = 'idle' | 'pending' | 'saving' | 'saved' | 'error'

const DEBOUNCE_MS = 1000

/**
 * Watches the diagram store and persists nodes/edges to Supabase 1s after the
 * last change. Skips the initial population (when the diagram is first loaded
 * into the store).
 */
export function useAutoSave(
  diagramId: string | null,
  options: { enabled?: boolean } = {},
): { status: SaveStatus; error: string | null } {
  const enabled = options.enabled ?? true
  const [status, setStatus] = useState<SaveStatus>('idle')
  const [error, setError] = useState<string | null>(null)

  const skipNextRef = useRef(true)
  const timerRef = useRef<number | null>(null)

  // Reset skip flag whenever the diagram id changes
  useEffect(() => {
    skipNextRef.current = true
    setStatus('idle')
    setError(null)
  }, [diagramId])

  useEffect(() => {
    if (!enabled || !diagramId) return
    // Subscribe to nodes/edges changes only
    const unsub = useDiagramStore.subscribe((state, prev) => {
      if (state.nodes === prev.nodes && state.edges === prev.edges) return
      if (skipNextRef.current) {
        skipNextRef.current = false
        return
      }
      setStatus('pending')
      if (timerRef.current !== null) clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(async () => {
        setStatus('saving')
        try {
          const { nodes, edges } = useDiagramStore.getState()
          await updateDiagram(diagramId, { flow_data: { nodes, edges } })
          setStatus('saved')
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Save failed')
          setStatus('error')
        }
      }, DEBOUNCE_MS)
    })
    return () => {
      unsub()
      if (timerRef.current !== null) clearTimeout(timerRef.current)
    }
  }, [diagramId, enabled])

  return { status, error }
}
