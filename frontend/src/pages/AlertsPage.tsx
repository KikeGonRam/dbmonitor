import { useCallback, useMemo, useState } from 'react'
import AlertCard from '@/components/alerts/AlertCard'
import EmptyState from '@/components/ui/EmptyState'
import ErrorBanner from '@/components/ui/ErrorBanner'
import { WithErrorBoundary } from '@/components/ui/ErrorBoundary'
import Icon from '@/components/ui/Icon'
import RowsSkeleton from '@/components/ui/RowsSkeleton'
import { useRemoteData } from '@/hooks/useRemoteData'
import { fetchAlerts } from '@/services/api'
import type { Alert, AlertStatus } from '@shared/types'

const SEVERITIES = ['critical', 'warning', 'info']
const STAT_CARDS = [
  { key: 'critical', label: 'Critical', color: 'var(--danger)', bg: 'var(--danger-bg)' },
  { key: 'warning', label: 'Warning', color: 'var(--warning)', bg: 'var(--warning-bg)' },
  { key: 'acknowledged', label: "Ack'd", color: 'var(--accent-bright)', bg: 'var(--accent-bg)' },
  { key: 'resolved', label: 'Resolved', color: 'var(--success)', bg: 'var(--success-bg)' },
]

/** Las tarjetas de gravedad no cuentan las alertas ya resueltas. */
function countFor(alerts: Alert[], key: string): number {
  return SEVERITIES.includes(key)
    ? alerts.filter(a => a.severity === key && a.status !== 'resolved').length
    : alerts.filter(a => a.status === key).length
}

export default function AlertsPage() {
  const { data: alerts, setData: setAlerts, loading, error } = useRemoteData<Alert[]>(
    fetchAlerts,
    [],
    'Failed to load alerts'
  )
  const [filter, setFilter] = useState('all')

  const changeStatus = useCallback(
    (id: string, status: AlertStatus) => setAlerts(p => p.map(a => (a.id === id ? { ...a, status } : a))),
    [setAlerts]
  )
  const acknowledge = useCallback((id: string) => changeStatus(id, 'acknowledged'), [changeStatus])
  const resolve = useCallback((id: string) => changeStatus(id, 'resolved'), [changeStatus])

  const filtered = useMemo(() => {
    if (filter === 'all') return alerts
    return alerts.filter(a => (SEVERITIES.includes(filter) ? a.severity : a.status) === filter)
  }, [alerts, filter])

  return (
    <WithErrorBoundary>
      <div className="space-y-5" role="main" aria-label="Alerts">
        <h1 className="text-[11px] tracking-[0.2em] uppercase font-bold" style={{ color: 'var(--accent-bright)' }}>
          Alerts
        </h1>

        {!loading && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {STAT_CARDS.map(({ key, label, color, bg }) => (
              <button
                key={key}
                onClick={() => setFilter(f => (f === key ? 'all' : key))}
                className="rounded border p-3 text-left transition-all duration-150"
                style={{ background: bg, borderColor: filter === key ? color : 'transparent' }}
              >
                <div className="text-xl font-bold tabular-nums" style={{ color }}>
                  {countFor(alerts, key)}
                </div>
                <div className="text-[8px] tracking-[0.15em] uppercase mt-0.5" style={{ color: 'var(--text-faint)' }}>
                  {label}
                </div>
              </button>
            ))}
          </div>
        )}

        {error && <ErrorBanner>{error}</ErrorBanner>}

        {loading ? (
          <RowsSkeleton rows={4} height="h-20" gap="space-y-3" />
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
              <AlertCard key={a.id ?? String(i)} alert={a} onAck={acknowledge} onResolve={resolve} />
            ))}
          </div>
        )}
      </div>
    </WithErrorBoundary>
  )
}
