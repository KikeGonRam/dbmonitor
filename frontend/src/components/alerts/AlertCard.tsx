import { memo } from 'react'
import { formatTimestamp } from '@/utils/helpers'
import type { Alert, AlertSeverity } from '@shared/types'

const SEV_STYLES: Record<AlertSeverity, { dot: string; bg: string; text: string }> = {
  critical: { dot: 'var(--danger)', bg: 'var(--danger-bg)', text: 'var(--danger)' },
  warning: { dot: 'var(--warning)', bg: 'var(--warning-bg)', text: 'var(--warning)' },
  info: { dot: 'var(--accent)', bg: 'var(--accent-bg)', text: 'var(--accent-bright)' },
}

export default memo(function AlertCard({
  alert,
  onAck,
  onResolve,
}: {
  alert: Alert
  onAck: (id: string) => void
  onResolve: (id: string) => void
}) {
  const sev = SEV_STYLES[alert.severity] ?? SEV_STYLES.info
  const isResolved = alert.status === 'resolved'
  return (
    <div
      className="rounded border p-4 transition-all duration-150"
      style={{
        borderColor: sev.bg,
        background: isResolved ? 'var(--bg-surface)' : sev.bg,
        opacity: isResolved ? 0.6 : 1,
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full mt-1 shrink-0" style={{ background: sev.dot }} aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-wide truncate" style={{ color: 'var(--text-primary)' }}>
              {alert.title}
            </p>
            <p className="text-[9px] tracking-wide mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {alert.message}
            </p>
            <p className="text-[8px] tracking-wider mt-1.5" style={{ color: 'var(--text-ghost)' }}>
              {formatTimestamp(alert.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className="px-1.5 py-0.5 rounded text-[7px] tracking-widest uppercase font-bold"
            style={{ background: sev.bg, color: sev.text }}
          >
            {alert.severity}
          </span>
          {!isResolved && alert.status !== 'acknowledged' && (
            <button
              onClick={() => onAck(alert.id)}
              className="px-2 py-1 rounded text-[8px] tracking-widest uppercase font-bold border transition-colors"
              style={{ borderColor: 'var(--border)', color: 'var(--text-faint)' }}
              onMouseEnter={e => {
                ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)'
                ;(e.currentTarget as HTMLElement).style.color = 'var(--accent-bright)'
              }}
              onMouseLeave={e => {
                ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
                ;(e.currentTarget as HTMLElement).style.color = 'var(--text-faint)'
              }}
              aria-label={`Acknowledge: ${alert.title}`}
            >
              Ack
            </button>
          )}
          {!isResolved && (
            <button
              onClick={() => onResolve(alert.id)}
              className="px-2 py-1 rounded text-[8px] tracking-widest uppercase font-bold border transition-colors"
              style={{ borderColor: 'var(--success-border)', color: 'var(--success)' }}
              aria-label={`Resolve: ${alert.title}`}
            >
              Resolve
            </button>
          )}
        </div>
      </div>
    </div>
  )
})
