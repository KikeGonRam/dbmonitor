import { formatBytes } from '@/utils/helpers'

export default function StorageBar({ used, total }: { used: number; total: number }) {
  const pct   = total > 0 ? Math.min((used / total) * 100, 100) : 0
  const color = pct > 85 ? 'var(--danger)' : pct > 65 ? 'var(--warning)' : 'var(--success)'
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[8px] tabular-nums" style={{ color }}>
          {pct.toFixed(1)}%
        </span>
        <span className="text-[8px] tabular-nums" style={{ color: 'var(--text-ghost)' }}>
          {formatBytes(used)} / {formatBytes(total)}
        </span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-elevated)' }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  )
}
