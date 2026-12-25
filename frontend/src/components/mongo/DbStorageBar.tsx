import { formatMb } from '@/utils/helpers'
import type { MongoDatabase } from '@shared/types'

const DB_COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#6b7280']

/** Reparto del espacio entre las bases del servidor. */
export default function DbStorageBar({ databases }: { databases: MongoDatabase[] }) {
  const total = databases.reduce((s, db) => s + db.sizeMb, 0) || 1

  return (
    <div className="rounded border border-[#1e2940] bg-[#0a0e17] p-4 space-y-3">
      <span className="text-[9px] tracking-[0.15em] text-[#10b981] uppercase font-bold block">
        Storage Distribution
      </span>
      {/* Stacked bar */}
      <div className="flex h-2 rounded overflow-hidden gap-[1px]">
        {databases.map((db, i) => (
          <div
            key={db.name}
            style={{
              width: `${(db.sizeMb / total) * 100}%`,
              background: DB_COLORS[i % DB_COLORS.length],
            }}
            title={`${db.name}: ${formatMb(db.sizeMb)}`}
          />
        ))}
      </div>
      {/* Legend */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-2 gap-x-4">
        {databases.map((db, i) => {
          const color = DB_COLORS[i % DB_COLORS.length]
          return (
            <div key={db.name} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2 h-2 rounded-sm shrink-0" style={{ background: color }} />
                <span className="text-[9px] tracking-wider text-[#475569] font-mono truncate">
                  {db.name}
                </span>
              </div>
              <span className="text-[9px] tracking-wider text-[#3b5280] shrink-0">
                {formatMb(db.sizeMb)}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
