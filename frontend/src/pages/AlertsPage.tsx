import { useState, useEffect, useCallback, useMemo, memo } from 'react'
import EmptyState from '@/components/ui/EmptyState'
import Icon from '@/components/ui/Icon'
import { WithErrorBoundary } from '@/components/ui/ErrorBoundary'
import { fetchAlerts } from '@/utils/api'
import { formatTimestamp } from '@/utils/helpers'
import type { Alert, AlertSeverity, AlertStatus } from '@shared/types'

const SEV_STYLES: Record<AlertSeverity, { dot: string; bg: string; text: string }> = {
  critical: { dot: 'var(--danger)', bg: 'var(--danger-bg)', text: 'var(--danger)' },
  warning: { dot: 'var(--warning)', bg: 'var(--warning-bg)', text: 'var(--warning)' },
  info: { dot: 'var(--accent)', bg: 'var(--accent-bg)', text: 'var(--accent-bright)' },
}

const AlertCard = memo(function AlertCard({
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

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState('all')

  const load = useCallback(async () => {
    setError(null)
    try {
      setAlerts(await fetchAlerts())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load alerts')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
    const h = () => void load()
    window.addEventListener('dbm:refresh', h)
    return () => window.removeEventListener('dbm:refresh', h)
  }, [load])

  const handleAck = useCallback(
    (id: string) => setAlerts(p => p.map(a => (a.id === id ? { ...a, status: 'acknowledged' as AlertStatus } : a))),
    []
  )
  const handleResolve = useCallback(
    (id: string) => setAlerts(p => p.map(a => (a.id === id ? { ...a, status: 'resolved' as AlertStatus } : a))),
    []
  )

  const stats = useMemo(
    () => ({
      critical: alerts.filter(a => a.severity === 'critical' && a.status !== 'resolved').length,
      warning: alerts.filter(a => a.severity === 'warning' && a.status !== 'resolved').length,
      acknowledged: alerts.filter(a => a.status === 'acknowledged').length,
      resolved: alerts.filter(a => a.status === 'resolved').length,
    }),
    [alerts]
  )

  const filtered = useMemo(
    () =>
      filter === 'all'
        ? alerts
        : ['critical', 'warning', 'info'].includes(filter)
          ? alerts.filter(a => a.severity === filter)
          : alerts.filter(a => a.status === filter),
    [alerts, filter]
  )

  const STAT_CARDS = [
    {
      key: 'critical',
      label: 'Critical',
      value: stats.critical,
      color: 'var(--danger)',
      bg: 'var(--danger-bg)',
    },
    {
      key: 'warning',
      label: 'Warning',
      value: stats.warning,
      color: 'var(--warning)',
      bg: 'var(--warning-bg)',
    },
    {
      key: 'acknowledged',
      label: "Ack'd",
      value: stats.acknowledged,
      color: 'var(--accent-bright)',
      bg: 'var(--accent-bg)',
    },
    {
      key: 'resolved',
      label: 'Resolved',
      value: stats.resolved,
      color: 'var(--success)',
      bg: 'var(--success-bg)',
    },
  ]

  return (
    <WithErrorBoundary>
      <div className="space-y-5" role="main" aria-label="Alerts">
        <h1 className="text-[11px] tracking-[0.2em] uppercase font-bold" style={{ color: 'var(--accent-bright)' }}>
          Alerts
        </h1>

        {!loading && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {STAT_CARDS.map(({ key, label, value, color, bg }) => (
              <button
                key={key}
                onClick={() => setFilter(f => (f === key ? 'all' : key))}
                className="rounded border p-3 text-left transition-all duration-150"
                style={{ background: bg, borderColor: filter === key ? color : 'transparent' }}
              >
                <div className="text-xl font-bold tabular-nums" style={{ color }}>
                  {value}
                </div>
                <div className="text-[8px] tracking-[0.15em] uppercase mt-0.5" style={{ color: 'var(--text-faint)' }}>
                  {label}
                </div>
              </button>
            ))}
          </div>
        )}

        {error && (
          <div
            className="rounded border px-4 py-3 text-[9px]"
            style={{ borderColor: 'var(--danger-border)', background: 'var(--danger-bg)', color: 'var(--danger)' }}
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-20 rounded animate-pulse" style={{ background: 'var(--bg-elevated)' }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Icon name="check" size={32} />}
            title={filter === 'all' ? 'No alerts' : `No ${filter} alerts`}
            message={filter === 'all' ? 'All systems operational.' : 'Try a different filter.'}
            action={filter !== 'all' ? { label: 'Show all', onClick: () => setFilter('all') } : undefined}
          />
        ) : (
          <div className="space-y-2">
            {filtered.map((a, i) => (
              <AlertCard key={a.id ?? String(i)} alert={a} onAck={handleAck} onResolve={handleResolve} />
            ))}
          </div>
        )}
      </div>
    </WithErrorBoundary>
  )
}
