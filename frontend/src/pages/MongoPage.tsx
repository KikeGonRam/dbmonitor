import DatabaseSidebar from '@/components/detail/DatabaseSidebar'
import DetailHeader from '@/components/detail/DetailHeader'
import { DetailSkeleton, DetailUnavailable, SelectDatabaseHint } from '@/components/detail/DetailStates'
import CollectionsGrid from '@/components/mongo/CollectionsGrid'
import DbStorageBar from '@/components/mongo/DbStorageBar'
import { useRemoteData } from '@/hooks/useRemoteData'
import { useSelectedDatabase } from '@/hooks/useSelectedDatabase'
import { fetchMongoDetail } from '@/services/api'
import { formatMb } from '@/utils/helpers'
import type { MongoDetailResponse } from '@shared/types'

export default function MongoPage() {
  const { data: detail, loading, error } = useRemoteData<MongoDetailResponse | null>(
    fetchMongoDetail,
    null,
    'Failed to load MongoDB detail'
  )
  const { selected, select, activeDb } = useSelectedDatabase(detail?.databases)

  if (loading) return <DetailSkeleton titleClass="w-32" pillClass="w-24" banner blocks={['h-12', 'h-64']} />
  if (!detail) return <DetailUnavailable engine="MongoDB" />

  return (
    <div className="space-y-5" style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>
      <DetailHeader
        title="MongoDB"
        version={detail.version}
        uptime={detail.uptime}
        accentClass="text-[#10b981]"
        totals={[
          { label: 'Databases', value: detail.totalDatabases },
          { label: 'Collections', value: detail.totalCollections },
        ]}
      />

      <DbStorageBar databases={detail.databases} />

      {error && (
        <div
          className="rounded border px-4 py-2 text-[9px] tracking-wider"
          style={{ borderColor: 'var(--danger-border)', background: 'var(--danger-bg)', color: 'var(--danger)' }}
        >
          Mongo detail request failed: {error}
        </div>
      )}

      <div className="flex gap-4">
        <DatabaseSidebar
          items={detail.databases.map(db => ({
            name: db.name,
            count: `${db.collectionCount} coll.`,
            sizeMb: db.sizeMb,
          }))}
          selected={selected}
          onSelect={select}
          activeClass="border-[#0a2d1e] bg-[#040e0a] border-l-2 border-l-[#10b981]"
        />

        <div className="flex-1 min-w-0 space-y-4">
          {activeDb ? (
            <>
              <div className="flex items-center flex-wrap gap-3 px-4 py-3 rounded border border-[#1e2940] bg-[#0a0e17]">
                <span className="text-[12px] tracking-wider text-[#e2e8f0] font-bold font-mono">{activeDb.name}</span>
                <span className="ml-auto text-[8px] tracking-widest uppercase text-[#3b5280]">
                  {activeDb.collectionCount} collections · {formatMb(activeDb.sizeMb)}
                </span>
              </div>
              <CollectionsGrid collections={activeDb.collections} />
            </>
          ) : (
            <SelectDatabaseHint />
          )}
        </div>
      </div>
    </div>
  )
}
