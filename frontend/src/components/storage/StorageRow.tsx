import { memo } from 'react'
import { formatBytes } from '@/utils/helpers'
import type { DatabaseStorage } from '@shared/types'
import StorageBar from './StorageBar'

export default memo(function StorageRow({ db }: { db: DatabaseStorage }) {
  return (
    <tr
      className="border-b transition-colors duration-100"
      style={{ borderColor: 'var(--border)' }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}
    >
      <td className="px-3 py-3">
        <span className="text-[10px] font-bold tracking-wide" style={{ color: 'var(--text-primary)' }}>
          {db.name}
        </span>
      </td>
      <td className="px-3 py-3">
        <span className="text-[9px] tabular-nums" style={{ color: 'var(--accent-bright)' }}>
          {formatBytes(db.sizeMb)}
        </span>
      </td>
      <td className="px-3 py-3 text-[9px]" style={{ color: 'var(--text-muted)' }}>
        {db.tables != null
          ? `${db.tables} tables`
          : db.collections != null
            ? `${db.collections} collections`
            : '—'
        }
      </td>
      <td className="px-3 py-3">
        <span
          className="px-1.5 py-0.5 rounded text-[8px] tracking-widest uppercase font-bold"
          style={{
            background: db.engine === 'mysql' ? 'var(--mysql-bg)' : 'var(--mongodb-bg)',
            color:      db.engine === 'mysql' ? 'var(--mysql)'    : 'var(--mongodb)',
          }}
        >
          {db.engine}
        </span>
      </td>
      <td className="px-3 py-3 min-w-[160px]">
        <StorageBar used={db.sizeMb} total={db.sizeMb * 1.5} />
      </td>
    </tr>
  )
})
