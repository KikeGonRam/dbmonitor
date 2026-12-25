import { useMemo, useState } from 'react'
import StorageRow from '@/components/storage/StorageRow'
import SummaryCard from '@/components/storage/SummaryCard'
import TopDatabasesChart from '@/components/storage/TopDatabasesChart'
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
import { fetchStorage } from '@/services/api'
import { formatBytes } from '@/utils/helpers'
import type { DatabaseStorage } from '@shared/types'

type SortBy = 'size' | 'name'
const SORT_OPTIONS: Array<{ key: SortBy; label: string }> = [
  { key: 'size', label: 'Sort: size' },
  { key: 'name', label: 'Sort: name' },
]

export default function StoragePage() {
  const { data: dbs, loading, error } = useRemoteData<DatabaseStorage[]>(fetchStorage, [], 'Failed to load storage')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<SortBy>('size')

  const totalMb = useMemo(() => dbs.reduce((acc, d) => acc + d.sizeMb, 0), [dbs])
  const largest = useMemo(() => dbs.reduce((a, b) => (a.sizeMb > b.sizeMb ? a : b), dbs[0]), [dbs])
  const filtered = useMemo(() => {
    const text = search.toLowerCase()
    return dbs
      .filter(d => !text || d.name.toLowerCase().includes(text))
      .sort((a, b) => (sortBy === 'size' ? b.sizeMb - a.sizeMb : a.name.localeCompare(b.name)))
  }, [dbs, search, sortBy])

  return (
    <WithErrorBoundary>
      <div className="space-y-5" role="main" aria-label="Storage">
        <PageHeading title="Storage" note="by database" />

        {!loading && dbs.length > 0 && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <SummaryCard label="Total Used" value={formatBytes(totalMb)} />
              <SummaryCard label="Databases" value={String(dbs.length)} />
              <SummaryCard label="Largest DB" value={formatBytes(largest.sizeMb)} sub={largest.name} />
            </div>
            <TopDatabasesChart databases={dbs} />
          </>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Search database…" label="Search databases" />
          <FilterButtons options={SORT_OPTIONS} value={sortBy} onChange={setSortBy} />
          <span className="text-[8px] tracking-wider ml-auto" style={{ color: 'var(--text-ghost)' }}>
            {filtered.length} databases
          </span>
        </div>

        {error && <ErrorBanner>{error}</ErrorBanner>}

        {loading ? (
          <RowsSkeleton rows={5} height="h-12" />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Icon name="storage" size={32} />}
            title="No databases found"
            message={search ? 'No results match the search.' : 'No storage data available.'}
            action={search ? { label: 'Clear search', onClick: () => setSearch('') } : undefined}
          />
        ) : (
          <DataTable label="Storage by database" headers={['Database', 'Size', 'Objects', 'Engine', 'Usage']}>
            {filtered.map(db => <StorageRow key={db.name} db={db} />)}
          </DataTable>
        )}
      </div>
    </WithErrorBoundary>
  )
}
