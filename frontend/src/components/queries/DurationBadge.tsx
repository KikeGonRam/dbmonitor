import { memo } from 'react'
import { formatMs } from '@/utils/helpers'

export default memo(function DurationBadge({ ms }: { ms: number }) {
  const color = ms > 5000 ? 'var(--danger)' : ms > 2000 ? 'var(--warning)' : 'var(--success)'
  const bg = ms > 5000 ? 'var(--danger-bg)' : ms > 2000 ? 'var(--warning-bg)' : 'var(--success-bg)'
  return (
    <span
      className="px-1.5 py-0.5 rounded text-[8px] font-bold tabular-nums"
      style={{ background: bg, color }}
    >
      {formatMs(ms)}
    </span>
  )
})
