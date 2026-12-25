import { memo } from 'react'
import Badge from '@/components/ui/Badge'
import { formatSeconds } from '@/utils/helpers'
import type { DbConnection } from '@shared/types'

const STATUS: Record<DbConnection['status'], { background: string; color: string }> = {
  active: { background: 'var(--danger-bg)', color: 'var(--danger)' },
  sleeping: { background: 'var(--bg-elevated)', color: 'var(--text-faint)' },
  waiting: { background: 'var(--warning-bg)', color: 'var(--warning)' },
}

export default memo(function ConnectionRow({ conn }: { conn: DbConnection }) {
  const isLong = conn.timeSeconds > 300
  return (
    <tr
      className="border-b transition-colors duration-100"
      style={{ borderColor: 'var(--border)' }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}
    >
      <td className="px-3 py-2.5">
        <span
          className="text-[9px] font-bold tracking-wide"
          style={{ color: 'var(--text-primary)' }}
        >
          {conn.user}
        </span>
      </td>
      <td className="px-3 py-2.5 text-[9px]" style={{ color: 'var(--text-muted)' }}>
        {conn.host}
      </td>
      <td className="px-3 py-2.5 text-[9px]" style={{ color: 'var(--text-muted)' }}>
        {conn.database || <span style={{ color: 'var(--text-ghost)' }}>—</span>}
      </td>
      <td className="px-3 py-2.5 text-[9px]" style={{ color: 'var(--text-muted)' }}>
        {conn.command}
      </td>
      <td className="px-3 py-2.5">
        <span
          className="text-[9px] font-bold tabular-nums"
          style={{ color: isLong ? 'var(--warning)' : 'var(--text-muted)' }}
        >
          {formatSeconds(conn.timeSeconds)}
        </span>
      </td>
      <td className="px-3 py-2.5">
        <Badge text={conn.status} {...STATUS[conn.status]} />
      </td>
    </tr>
  )
})
