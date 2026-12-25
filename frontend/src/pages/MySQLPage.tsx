import DatabaseSidebar from '@/components/detail/DatabaseSidebar'
import DetailHeader from '@/components/detail/DetailHeader'
import { DetailSkeleton, DetailUnavailable, SelectDatabaseHint } from '@/components/detail/DetailStates'
import EngineBreakdown from '@/components/mysql/EngineBreakdown'
import TablesGrid from '@/components/mysql/TablesGrid'
import { useRemoteData } from '@/hooks/useRemoteData'
import { useSelectedDatabase } from '@/hooks/useSelectedDatabase'
import { fetchMysqlDetail } from '@/services/api'
import { formatMb } from '@/utils/helpers'
import type { MySqlDetailResponse } from '@shared/types'

export default function MySQLPage() {
  const { data: detail, loading } = useRemoteData<MySqlDetailResponse | null>(
    fetchMysqlDetail,
    null,
    'Failed to load MySQL detail'
  )
  const { selected, select, activeDb } = useSelectedDatabase(detail?.databases)

  if (loading) return <DetailSkeleton titleClass="w-28" pillClass="w-20" blocks={['h-12', 'h-28', 'h-64']} />
  if (!detail) return <DetailUnavailable engine="MySQL" />

  return (
    <div className="space-y-5" style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>
      <DetailHeader
        title="MySQL"
        version={detail.version}
        uptime={detail.uptime}
        accentClass="text-[#60a5fa]"
        totals={[
          { label: 'Databases', value: detail.totalDatabases },
          { label: 'Tables', value: detail.totalTables },
        ]}
      />

      <div className="flex gap-4">
        <DatabaseSidebar
          items={detail.databases.map(db => ({
            name: db.name,
            count: `${db.tables.length} tables`,
            sizeMb: db.sizeMb,
          }))}
          selected={selected}
          onSelect={select}
          activeClass="border-[#1a3d6b] bg-[#0a1628] border-l-2 border-l-[#3b82f6]"
        />

        <div className="flex-1 min-w-0 space-y-4">
          {activeDb ? (
            <>
              <div className="flex items-center flex-wrap gap-3 px-4 py-3 rounded border border-[#1e2940] bg-[#0a0e17]">
                <span className="text-[12px] tracking-wider text-[#e2e8f0] font-bold font-mono">{activeDb.name}</span>
                <span className="text-[8px] tracking-wider text-[#2d4060]">charset: {activeDb.charset}</span>
                <span className="text-[8px] tracking-wider text-[#2d4060]">collation: {activeDb.collation}</span>
                <span className="ml-auto text-[8px] tracking-widest uppercase text-[#3b5280]">
                  {activeDb.tables.length} tables · {formatMb(activeDb.sizeMb)}
                </span>
              </div>
              {activeDb.tables.length > 0 && <EngineBreakdown tables={activeDb.tables} />}
              <TablesGrid tables={activeDb.tables} />
            </>
          ) : (
            <SelectDatabaseHint />
          )}
        </div>
      </div>
    </div>
  )
}
