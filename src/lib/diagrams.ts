import { supabase } from './supabase'
import type {
  DiagramInsert,
  DiagramRow,
  DiagramUpdate,
} from '@/types/supabase'

export async function listDiagrams(): Promise<DiagramRow[]> {
  const { data, error } = await supabase
    .from('diagrams')
    .select('*')
    .order('updated_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as DiagramRow[]
}

export async function getDiagram(id: string): Promise<DiagramRow | null> {
  const { data, error } = await supabase
    .from('diagrams')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return (data as DiagramRow | null) ?? null
}

export async function createDiagram(insert: Partial<DiagramInsert> = {}) {
  const payload = {
    title: insert.title ?? 'Untitled diagram',
    description: insert.description ?? null,
    flow_data: insert.flow_data ?? { nodes: [], edges: [] },
    parent_diagram_id: insert.parent_diagram_id ?? null,
  }
  const { data, error } = await supabase
    .from('diagrams')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data as DiagramRow
}

export async function updateDiagram(id: string, update: DiagramUpdate) {
  const { data, error } = await supabase
    .from('diagrams')
    .update(update)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as DiagramRow
}

export async function deleteDiagram(id: string) {
  const { error } = await supabase.from('diagrams').delete().eq('id', id)
  if (error) throw error
}

/**
 * Walk up `parent_diagram_id` from the given diagram until reaching a root,
 * returning an array ordered root → … → self.
 *
 * Cap depth to guard against accidental cycles.
 */
export async function getDiagramAncestry(
  id: string,
  maxDepth = 10,
): Promise<DiagramRow[]> {
  const chain: DiagramRow[] = []
  const seen = new Set<string>()
  let cursor: string | null = id
  while (cursor && chain.length < maxDepth) {
    if (seen.has(cursor)) break
    seen.add(cursor)
    const row = await getDiagram(cursor)
    if (!row) break
    chain.unshift(row)
    cursor = row.parent_diagram_id
  }
  return chain
}
