import { useMemo, useState } from 'react'
import SortHeader from '@/components/detail/SortHeader'
import { useSortedRows } from '@/hooks/useSortedRows'
import { formatMb, formatNumber } from '@/utils/helpers'
import type { MongoCollection } from '@shared/types'
import CappedBadge from './CappedBadge'
import CollectionDetail from './CollectionDetail'
import DocSizeBar from './DocSizeBar'

/** Colecciones de una base, ordenables y con detalle desplegable. */
export default function CollectionsGrid({ collections }: { collections: MongoCollection[] }) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const { sorted, sortKey, sortDir, toggleSort } = useSortedRows<MongoCollection, keyof MongoCollection>(
    collections,
    'totalSizeMb'
  )
  const sort = { active: sortKey, dir: sortDir, onSort: toggleSort, activeClass: 'text-[#10b981]' }

  const maxAvgDoc = useMemo(
    () => Math.max(...collections.map(c => c.avgDocSizeBytes), 1),
    [collections]
  )

  return (
    <div className="rounded border border-[#1e2940] bg-[#0a0e17] overflow-hidden">
      {/* Head */}
      <div className="grid grid-cols-[1.6fr_90px_160px_90px_65px_80px] gap-2
                      border-b border-[#1e2940] bg-[#060a12] px-4 py-2.5 items-center">
        <SortHeader label="Collection" column="name" {...sort} />
        <SortHeader label="Docs" column="documentCount" {...sort} />
        <SortHeader label="Avg Doc Size" column="avgDocSizeBytes" {...sort} />
        <SortHeader label="Size" column="totalSizeMb" {...sort} />
        <SortHeader label="Idx" column="indexes" {...sort} />
        <SortHeader label="Capped" column="capped" {...sort} />
      </div>

      {sorted.length === 0 ? (
        <div className="py-10 text-center text-[9px] tracking-wider text-[#2d4060]">
          No collections
        </div>
      ) : sorted.map(col => {
        const isOpen = expanded === col.name
        return (
          <div key={col.name}>
            <div
              onClick={() => setExpanded(isOpen ? null : col.name)}
              className="grid grid-cols-[1.6fr_90px_160px_90px_65px_80px] gap-2
                         border-b border-[#0d1424] px-4 py-2.5 items-center
                         cursor-pointer hover:bg-[#0d1424] transition-colors"
            >
              <span className="text-[10px] tracking-wider text-[#64748b] truncate font-mono">
                {col.name}
              </span>
              <span className="text-[10px] tracking-wider text-[#475569]">
                {formatNumber(col.documentCount)}
              </span>
              <DocSizeBar bytes={col.avgDocSizeBytes} maxBytes={maxAvgDoc} />
              <span className="text-[10px] tracking-wider text-[#475569]">
                {formatMb(col.totalSizeMb)}
              </span>
              <span className="text-[10px] tracking-wider text-[#3b5280]">
                {col.indexes}
              </span>
              <CappedBadge capped={col.capped} />
            </div>

            {isOpen && <CollectionDetail collection={col} />}
          </div>
        )
      })}
    </div>
  )
}
