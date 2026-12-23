import { useState, useEffect, useCallback } from 'react'
import KpiCards from '@/components/dashboard/KpiCards'
import { PerformanceChart, DiskIoChart, ConnectionsChart, StorageChart } from '@/components/dashboard/Charts'
import { WithErrorBoundary } from '@/components/ui/ErrorBoundary'
import Icon from '@/components/ui/Icon'
import { fetchKpi, fetchPerformance, fetchConnections, fetchStorage } from '@/utils/api'
import type { KpiMetrics, PerformanceDataPoint, DbConnection, DatabaseStorage } from '@shared/types'

export default function DashboardOverview() {
  const [kpi,         setKpi]         = useState<KpiMetrics | null>(null)
  const [performance, setPerformance] = useState<PerformanceDataPoint[]>([])
  const [connections, setConnections] = useState<DbConnection[]>([])
  const [storage,     setStorage]     = useState<DatabaseStorage[]>([])
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState<string | null>(null)

  const load = useCallback(async () => {
    setError(null)
    try {
      const [k, p, c, s] = await Promise.all([
        fetchKpi(), fetchPerformance(), fetchConnections(), fetchStorage(),
      ])
      setKpi(k); setPerformance(p); setConnections(c); setStorage(s)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load data')
    }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    void load()
    const handler = () => void load()
    window.addEventListener('dbm:refresh', handler)
    return () => window.removeEventListener('dbm:refresh', handler)
  }, [load])

  return (
    <div className="space-y-5" role="main" aria-label="Dashboard Overview">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-3">
          <h1 className="text-[11px] tracking-[0.2em] uppercase font-bold" style={{ color: 'var(--accent-bright)' }}>
            Overview
          </h1>
          <span className="text-[8px] tracking-wider" style={{ color: 'var(--text-ghost)' }}>
            real-time · auto-refresh 3s
          </span>
        </div>
        {error && (
          <button
            onClick={() => void load()}
            className="text-[9px] tracking-widest uppercase px-2 py-1 rounded border transition-colors"
            style={{ color: 'var(--danger)', borderColor: 'var(--danger-border)' }}
          >
            <Icon name="retry" size={12} /> Retry
          </button>
        )}
      </div>

      {error && (
        <div
          className="rounded border px-4 py-2 text-[9px] tracking-wider"
          style={{ borderColor: 'var(--danger-border)', background: 'var(--danger-bg)', color: 'var(--danger)' }}
        >
          {error}
        </div>
      )}

      <WithErrorBoundary>
        <KpiCards metrics={kpi} loading={loading} />
      </WithErrorBoundary>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <WithErrorBoundary><PerformanceChart data={performance} loading={loading} /></WithErrorBoundary>
        <WithErrorBoundary><DiskIoChart data={performance} loading={loading} /></WithErrorBoundary>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <WithErrorBoundary><ConnectionsChart connections={connections} loading={loading} /></WithErrorBoundary>
        <WithErrorBoundary><StorageChart databases={storage} loading={loading} /></WithErrorBoundary>
      </div>
    </div>
  )
}
