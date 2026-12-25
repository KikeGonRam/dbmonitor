import KpiCards from '@/components/dashboard/KpiCards'
import { PerformanceChart, DiskIoChart, ConnectionsChart, StorageChart } from '@/components/dashboard/Charts'
import { WithErrorBoundary } from '@/components/ui/ErrorBoundary'
import { useRemoteData } from '@/hooks/useRemoteData'
import Icon from '@/components/ui/Icon'
import { fetchKpi, fetchPerformance, fetchConnections, fetchStorage } from '@/services/api'
import type { KpiMetrics, PerformanceDataPoint, DbConnection, DatabaseStorage } from '@shared/types'

interface Overview {
  kpi: KpiMetrics | null
  performance: PerformanceDataPoint[]
  connections: DbConnection[]
  storage: DatabaseStorage[]
}

const EMPTY: Overview = { kpi: null, performance: [], connections: [], storage: [] }

async function fetchOverview(): Promise<Overview> {
  const [kpi, performance, connections, storage] = await Promise.all([
    fetchKpi(), fetchPerformance(), fetchConnections(), fetchStorage(),
  ])
  return { kpi, performance, connections, storage }
}

export default function DashboardOverview() {
  const { data, loading, error, reload } = useRemoteData(fetchOverview, EMPTY, 'Failed to load data')
  const { kpi, performance, connections, storage } = data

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
            onClick={() => void reload()}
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
