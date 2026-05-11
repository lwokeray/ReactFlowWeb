import { toPng, toSvg } from 'html-to-image'
import {
  getNodesBounds,
  getViewportForBounds,
  type Viewport,
} from '@xyflow/react'
import type { DiagramEdge, DiagramNode, DiagramSnapshot } from '@/types/diagram'

const FILENAME_PREFIX = 'architecture'

function timestamp(): string {
  const d = new Date()
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(
    d.getHours(),
  )}${pad(d.getMinutes())}`
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}

// ──────────────────────────── JSON ────────────────────────────

export function exportJson(snapshot: DiagramSnapshot, filename?: string) {
  const json = JSON.stringify(snapshot, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  downloadBlob(blob, filename ?? `${FILENAME_PREFIX}-${timestamp()}.json`)
}

export interface ImportResult {
  nodes: DiagramNode[]
  edges: DiagramEdge[]
  viewport?: Viewport
}

/**
 * Validate and parse a JSON string into a diagram snapshot.
 * Throws on shape mismatch — caller should surface a UI error.
 */
export function parseDiagramJson(raw: string): ImportResult {
  const data: unknown = JSON.parse(raw)
  if (typeof data !== 'object' || data === null) {
    throw new Error('Invalid file: expected JSON object')
  }
  const obj = data as Record<string, unknown>
  if (!Array.isArray(obj.nodes) || !Array.isArray(obj.edges)) {
    throw new Error('Invalid file: missing nodes or edges array')
  }
  for (const n of obj.nodes) {
    if (typeof n !== 'object' || n === null) {
      throw new Error('Invalid node entry')
    }
    const nn = n as Record<string, unknown>
    if (typeof nn.id !== 'string' || typeof nn.position !== 'object') {
      throw new Error('Invalid node: missing id or position')
    }
  }
  for (const e of obj.edges) {
    if (typeof e !== 'object' || e === null) {
      throw new Error('Invalid edge entry')
    }
    const ee = e as Record<string, unknown>
    if (
      typeof ee.id !== 'string' ||
      typeof ee.source !== 'string' ||
      typeof ee.target !== 'string'
    ) {
      throw new Error('Invalid edge: missing id/source/target')
    }
  }
  return {
    nodes: obj.nodes as DiagramNode[],
    edges: obj.edges as DiagramEdge[],
    viewport: obj.viewport as Viewport | undefined,
  }
}

// ─────────────────────────── PNG/SVG ──────────────────────────

const IMG_PADDING = 0.1 // 10% padding
const IMG_MAX_WIDTH = 4096
const IMG_MAX_HEIGHT = 4096
const IMG_BG = '#ffffff'

interface ImageExportOptions {
  nodes: DiagramNode[]
  filename?: string
}

/**
 * Find the React Flow viewport DOM element. Errors if the editor isn't mounted.
 */
function findViewportElement(): HTMLElement {
  const el = document.querySelector<HTMLElement>('.react-flow__viewport')
  if (!el) throw new Error('React Flow viewport not found in DOM')
  return el
}

function computeBoundsAndTransform(nodes: DiagramNode[]): {
  width: number
  height: number
  transform: string
} {
  const bounds = getNodesBounds(nodes)
  const w = Math.min(IMG_MAX_WIDTH, Math.max(800, bounds.width + 200))
  const h = Math.min(IMG_MAX_HEIGHT, Math.max(600, bounds.height + 200))
  const viewport = getViewportForBounds(bounds, w, h, 0.5, 2, IMG_PADDING)
  const transform = `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`
  return { width: w, height: h, transform }
}

export async function exportPng({ nodes, filename }: ImageExportOptions) {
  const viewport = findViewportElement()
  const { width, height, transform } = computeBoundsAndTransform(nodes)

  const dataUrl = await toPng(viewport, {
    backgroundColor: IMG_BG,
    width,
    height,
    style: {
      width: `${width}px`,
      height: `${height}px`,
      transform,
    },
    pixelRatio: 2,
    filter: filterNonViewportControls,
  })

  downloadDataUrl(dataUrl, filename ?? `${FILENAME_PREFIX}-${timestamp()}.png`)
}

export async function exportSvg({ nodes, filename }: ImageExportOptions) {
  const viewport = findViewportElement()
  const { width, height, transform } = computeBoundsAndTransform(nodes)

  const dataUrl = await toSvg(viewport, {
    backgroundColor: IMG_BG,
    width,
    height,
    style: {
      width: `${width}px`,
      height: `${height}px`,
      transform,
    },
    filter: filterNonViewportControls,
  })

  downloadDataUrl(dataUrl, filename ?? `${FILENAME_PREFIX}-${timestamp()}.svg`)
}

/**
 * Skip the on-canvas controls/minimap/panels when rasterising.
 * They live as siblings of the viewport but get scooped up by html-to-image
 * walking the viewport's parent tree if not filtered.
 */
function filterNonViewportControls(node: HTMLElement): boolean {
  if (!(node instanceof Element)) return true
  const cls = (node as Element).className
  const className = typeof cls === 'string' ? cls : ''
  return (
    !className.includes('react-flow__minimap') &&
    !className.includes('react-flow__controls') &&
    !className.includes('react-flow__panel')
  )
}
