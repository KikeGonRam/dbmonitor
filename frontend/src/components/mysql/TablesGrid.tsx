import { useState } from 'react'
import SortHeader from '@/components/detail/SortHeader'
import { useSortedRows } from '@/hooks/useSortedRows'
import { formatMb, formatNumber } from '@/utils/helpers'
import type { MySqlTable } from '@shared/types'
import EngineBadge from './EngineBadge'
import TableDetail from './TableDetail'

type SortKey = 'name' | 'rows' | 'dataSizeMb' | 'indexSizeMb'

/** Tablas de una base, ordenables y con detalle desplegable. */
export default function TablesGrid({ tables }: { tables: MySqlTable[] }) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const { sorted, sortKey, sortDir, toggleSort } = useSortedRows<MySqlTable, SortKey>(tables, 'dataSizeMb')
  const sort = { active: sortKey, dir: sortDir, onSort: toggleSort, activeClass: 'text-[#60a5fa]' }

  return (
    <div className="rounded border border-[#1e2940] bg-[#0a0e17] overflow-hidden">
      {/* Head */}
      <div className="grid grid-cols-[1.8fr_80px_80px_80px_90px_130px] gap-2
                      border-b border-[#1e2940] bg-[#060a12] px-4 py-2.5 items-center">
        <SortHeader label="Table" column="name" {...sort} />
        <SortHeader label="Rows" column="rows" {...sort} />
        <SortHeader label="Data" column="dataSizeMb" {...sort} />
        <SortHeader label="Index" column="indexSizeMb" {...sort} />
        <span className="text-[8px] tracking-[0.15em] text-[#3b5280] uppercase font-bold">Engine</span>
        <span className="text-[8px] tracking-[0.15em] text-[#3b5280] uppercase font-bold">Collation</span>
      </div>

      {sorted.length === 0 ? (
        <div className="py-10 text-center text-[9px] tracking-wider text-[#2d4060]">
          No tables
        </div>
      ) : sorted.map(t => {
        const isOpen = expanded === t.name
        return (
          <div key={t.name}>
            <div
              onClick={() => setExpanded(isOpen ? null : t.name)}
              className="grid grid-cols-[1.8fr_80px_80px_80px_90px_130px] gap-2
                         border-b border-[#0d1424] px-4 py-2.5 items-center
                         cursor-pointer hover:bg-[#0d1424] transition-colors"
            >
              <span className="text-[10px] tracking-wider text-[#64748b] truncate font-mono">
                {t.name}
              </span>
              <span className="text-[10px] tracking-wider text-[#475569]">
                {formatNumber(t.rows)}
              </span>
              <span className="text-[10px] tracking-wider text-[#475569]">{formatMb(t.dataSizeMb, 1)}</span>
              <span className="text-[10px] tracking-wider text-[#3b5280]">{formatMb(t.indexSizeMb, 1)}</span>
              <EngineBadge engine={t.engine} />
              <span className="text-[9px] tracking-wider text-[#2d4060] truncate">{t.collation}</span>
            </div>

            {isOpen && <TableDetail table={t} />}
          </div>
        )
      })}
    </div>
  )
}
