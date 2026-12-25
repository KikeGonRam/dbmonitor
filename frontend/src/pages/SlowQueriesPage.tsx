import { useMemo, useState } from 'react'
import QueryRow from '@/components/queries/QueryRow'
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
import { fetchSlowQueries } from '@/services/api'
import type { SlowQuery } from '@shared/types'

const STATUS_OPTIONS = ['all', 'active', 'completed', 'killed'].map(key => ({ key, label: key }))
const DURATION_OPTIONS = [
  { key: 'all', label: 'All' },
  { key: 'gt5000', label: '>5s' },
  { key: 'gt2000', label: '>2s' },
  { key: 'lt2000', label: '<2s' },
]

function matchesDuration(ms: number, filter: string): boolean {
  if (filter === 'gt5000') return ms > 5000
  if (filter === 'gt2000') return ms > 2000
  if (filter === 'lt2000') return ms <= 2000
  return true
}

export default function SlowQueriesPage() {
  const { data: queries, loading, error } = useRemoteData<SlowQuery[]>(fetchSlowQueries, [], 'Failed to load')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [duration, setDuration] = useState('all')
  const hasFilters = Boolean(search) || status !== 'all' || duration !== 'all'

  const filtered = useMemo(() => {
    const text = search.toLowerCase()
    return queries.filter(
      q =>
        (!text || q.query.toLowerCase().includes(text) || q.user.toLowerCase().includes(text)) &&
        (status === 'all' || q.status.toLowerCase() === status) &&
        matchesDuration(q.durationMs, duration)
    )
  }, [queries, search, status, duration])

  const clearFilters = () => {
    setSearch('')
    setStatus('all')
    setDuration('all')
  }

  return (
    <WithErrorBoundary>
      <div className="space-y-4" role="main" aria-label="Slow Queries">
        <PageHeading title="Slow Queries" note="threshold: 1500ms" />

        <div className="flex flex-wrap items-center gap-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Search query or user…" label="Search queries" />
          <FilterButtons options={STATUS_OPTIONS} value={status} onChange={setStatus} />
          <FilterButtons options={DURATION_OPTIONS} value={duration} onChange={setDuration} />
          <span className="text-[8px] tracking-wider ml-auto" style={{ color: 'var(--text-ghost)' }}>
            {filtered.length} / {queries.length} queries
          </span>
        </div>

        {loading ? (
          <RowsSkeleton rows={6} height="h-10" />
        ) : error ? (
          <ErrorBanner>{error}</ErrorBanner>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Icon name="target" size={32} />}
            title="No slow queries"
            message={hasFilters ? 'No results match the current filters.' : 'All queries running within threshold.'}
            action={hasFilters ? { label: 'Clear filters', onClick: clearFilters } : undefined}
          />
        ) : (
          <DataTable
            label="Slow queries list"
            headers={['Timestamp', 'Query', 'User', 'Database', 'Duration', 'Status', '']}
          >
            {filtered.map((q, i) => <QueryRow key={q.id ?? String(i)} query={q} />)}
          </DataTable>
        )}
      </div>
    </WithErrorBoundary>
  )
}
