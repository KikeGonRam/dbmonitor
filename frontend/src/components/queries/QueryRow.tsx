import { memo, useState } from 'react'
import Badge from '@/components/ui/Badge'
import Icon from '@/components/ui/Icon'
import { formatTimestamp } from '@/utils/helpers'
import type { SlowQuery } from '@shared/types'
import DurationBadge from './DurationBadge'

const STATUS: Record<string, { background: string; color: string }> = {
  active: { background: 'var(--danger-bg)', color: 'var(--danger)' },
  completed: { background: 'var(--success-bg)', color: 'var(--success)' },
  killed: { background: 'var(--warning-bg)', color: 'var(--warning)' },
}
const UNKNOWN = { background: 'var(--bg-elevated)', color: 'var(--text-faint)' }

export default memo(function QueryRow({ query }: { query: SlowQuery }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <>
      <tr
        className="border-b cursor-pointer transition-colors duration-100"
        style={{ borderColor: 'var(--border)' }}
        onClick={() => setExpanded(e => !e)}
        onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)')}
        onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = '')}
        aria-expanded={expanded}
      >
        <td className="px-3 py-2.5 text-[9px]" style={{ color: 'var(--text-muted)' }}>
          {formatTimestamp(query.executedAt)}
        </td>
        <td className="px-3 py-2.5 max-w-[240px]">
          <code className="text-[9px] truncate block" style={{ color: 'var(--text-primary)' }}>
            {query.query.slice(0, 80)}{query.query.length > 80 ? '…' : ''}
          </code>
        </td>
        <td className="px-3 py-2.5 text-[9px]" style={{ color: 'var(--text-muted)' }}>{query.user}</td>
        <td className="px-3 py-2.5 text-[9px]" style={{ color: 'var(--text-muted)' }}>{query.database}</td>
        <td className="px-3 py-2.5"><DurationBadge ms={query.durationMs} /></td>
        <td className="px-3 py-2.5"><Badge text={query.status} {...(STATUS[query.status.toLowerCase()] ?? UNKNOWN)} /></td>
        <td className="px-3 py-2.5 text-[10px] text-center" style={{ color: 'var(--text-ghost)' }}>
          <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={10} />
        </td>
      </tr>
      {expanded && (
        <tr style={{ background: 'var(--bg-elevated)' }}>
          <td colSpan={7} className="px-4 py-3">
            <div className="rounded border p-3" style={{ borderColor: 'var(--border)' }}>
              <p className="text-[8px] tracking-widest uppercase mb-1.5" style={{ color: 'var(--text-ghost)' }}>
                Full Query
              </p>
              <code
                className="text-[9px] leading-relaxed whitespace-pre-wrap break-all block"
                style={{ color: 'var(--text-secondary)' }}
              >
                {query.query}
              </code>
            </div>
          </td>
        </tr>
      )}
    </>
  )
})
