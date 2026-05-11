import { Link } from 'react-router-dom'
import type { DiagramRow } from '@/types/supabase'

interface Props {
  ancestry: DiagramRow[]
  currentId: string
}

export function Breadcrumb({ ancestry, currentId }: Props) {
  if (ancestry.length <= 1) return null
  return (
    <nav className="flex min-w-0 items-center gap-1 text-xs text-slate-500">
      {ancestry.map((row, i) => {
        const isCurrent = row.id === currentId
        return (
          <div
            key={row.id}
            className="flex min-w-0 shrink items-center gap-1"
          >
            {i > 0 && <span className="shrink-0 text-slate-300">/</span>}
            {isCurrent ? (
              <span className="truncate font-medium text-slate-700">
                {row.title}
              </span>
            ) : (
              <Link
                to={`/diagrams/${row.id}`}
                className="truncate hover:text-blue-600 hover:underline"
                title={row.title}
              >
                {row.title}
              </Link>
            )}
          </div>
        )
      })}
    </nav>
  )
}
