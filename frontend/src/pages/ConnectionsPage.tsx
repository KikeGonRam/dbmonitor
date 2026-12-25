import { useMemo, useState } from 'react'
import ConnectionRow from '@/components/connections/ConnectionRow'
import StatCard from '@/components/connections/StatCard'
import DataTable from '@/components/ui/DataTable'
import EmptyState from '@/components/ui/EmptyState'
import ErrorBanner from '@/components/ui/ErrorBanner'
import { WithErrorBoundary } from '@/components/ui/ErrorBoundary'
import FilterButtons from '@/components/ui/FilterButtons'
import Icon from '@/components/ui/Icon'
import PageHeading from '@/components/ui/PageHeading'
import RowsSkeleton from '@/components/ui/RowsSkeleton'
import SearchInput from '@/components/ui/SearchInput'
import { useRemoteData } from '@/hooks/useRemoteData'
import { fetchConnections } from '@/services/api'
import type { DbConnection } from '@shared/types'

type StatusFilter = 'all' | DbConnection['status']
const STATUS_OPTIONS = (['all', 'active', 'sleeping', 'waiting'] as const).map(key => ({ key, label: key }))

export default function ConnectionsPage() {
  const { data: conns, loading, error } = useRemoteData<DbConnection[]>(
    fetchConnections,
    [],
    'Failed to load connections'
  )
  const [status, setStatus] = useState<StatusFilter>('all')
  const [search, setSearch] = useState('')
  const hasFilters = Boolean(search) || status !== 'all'
  const count = (s: DbConnection['status']) => conns.filter(c => c.status === s).length

  const filtered = useMemo(() => {
    const text = search.toLowerCase()
    return conns.filter(
      c =>
        (status === 'all' || c.status === status) &&
        [c.user, c.host, c.database, c.command].some(field => field.toLowerCase().includes(text))
    )
  }, [conns, status, search])

  const clearFilters = () => {
    setSearch('')
    setStatus('all')
  }

  return (
    <WithErrorBoundary>
      <div className="space-y-5" role="main" aria-label="Connections">
        <PageHeading title="Connections" note="live · auto-refresh 3s" />

        {!loading && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="Total" value={conns.length} color="var(--accent-bright)" />
            <StatCard label="Active" value={count('active')} color="var(--danger)" />
            <StatCard label="Sleeping" value={count('sleeping')} color="var(--text-muted)" />
            <StatCard label="Waiting" value={count('waiting')} color="var(--warning)" />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Search user, host, db…" label="Search connections" />
          <FilterButtons options={STATUS_OPTIONS} value={status} onChange={setStatus} />
          <span className="text-[8px] tracking-wider ml-auto" style={{ color: 'var(--text-ghost)' }}>
            {filtered.length} / {conns.length}
          </span>
        </div>

        {error && <ErrorBanner>{error}</ErrorBanner>}

        {loading ? (
          <RowsSkeleton rows={7} height="h-10" />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Icon name="ban" size={32} />}
            title="No connections"
            message={hasFilters ? 'No results match current filters.' : 'No active connections.'}
            action={hasFilters ? { label: 'Clear filters', onClick: clearFilters } : undefined}
          />
        ) : (
          <DataTable
            label="Active connections"
            headers={['User', 'Host', 'Database', 'Command', 'Time', 'Status']}
          >
            {filtered.map(c => <ConnectionRow key={c.id} conn={c} />)}
          </DataTable>
        )}
      </div>
    </WithErrorBoundary>
  )
}
