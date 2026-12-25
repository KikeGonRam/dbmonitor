import DetailFacts from '@/components/detail/DetailFacts'
import { formatMb } from '@/utils/helpers'
import type { MySqlTable } from '@shared/types'

/** Tamaño total y proporción entre datos e índices de una tabla. */
export default function TableDetail({ table: t }: { table: MySqlTable }) {
  const totalMb = t.dataSizeMb + t.indexSizeMb
  const dataPct = totalMb > 0 ? (t.dataSizeMb / totalMb) * 100 : 0

  return (
    <div className="bg-[#060a12] border-b border-[#1e2940] px-6 py-4 space-y-3">
      <DetailFacts
        valueClass="text-[#60a5fa]"
        facts={[
          { label: 'Total Size',  value: formatMb(totalMb, 1) },
          { label: 'Index Ratio', value: `${((t.indexSizeMb / (totalMb || 1)) * 100).toFixed(0)}%` },
          { label: 'Engine',      value: t.engine },
          { label: 'Collation',   value: t.collation },
        ]}
      />
      <div className="space-y-1">
        <div className="flex justify-between text-[8px] tracking-wider text-[#2d4060]">
          <span>Data — {formatMb(t.dataSizeMb, 1)}</span>
          <span>Index — {formatMb(t.indexSizeMb, 1)}</span>
        </div>
        <div className="flex h-1.5 rounded overflow-hidden bg-[#0d1424]">
          <div className="h-full bg-[#3b82f6]" style={{ width: `${dataPct}%` }} />
          <div className="h-full bg-[#8b5cf6]" style={{ width: `${100 - dataPct}%` }} />
        </div>
        <div className="flex gap-4 text-[8px] tracking-wider text-[#2d4060]">
          <span className="flex items-center gap-1">
            <span className="w-2 h-1 bg-[#3b82f6] rounded-sm inline-block" />Data
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-1 bg-[#8b5cf6] rounded-sm inline-block" />Index
          </span>
        </div>
      </div>
    </div>
  )
}
