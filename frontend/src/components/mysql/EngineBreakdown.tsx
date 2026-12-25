import type { MySqlStorageEngine, MySqlTable } from '@shared/types'
import { ENGINE_COLOR } from './engineStyles'

/** Reparto de las tablas por motor de almacenamiento. */
export default function EngineBreakdown({ tables }: { tables: MySqlTable[] }) {
  const counts = tables.reduce<Record<string, number>>((acc, t) => {
    acc[t.engine] = (acc[t.engine] ?? 0) + 1
    return acc
  }, {})
  const total = tables.length || 1

  return (
    <div className="rounded border border-[#1e2940] bg-[#0a0e17] p-4 space-y-3">
      <span className="text-[9px] tracking-[0.15em] text-[#60a5fa] uppercase font-bold block">
        Storage Engine Distribution
      </span>
      {/* Stacked bar */}
      <div className="flex h-2 rounded overflow-hidden gap-[1px]">
        {Object.entries(counts).map(([eng, count]) => (
          <div
            key={eng}
            style={{ width: `${(count / total) * 100}%`, background: ENGINE_COLOR[eng as MySqlStorageEngine] ?? '#1e2940' }}
            title={`${eng}: ${count} tables`}
          />
        ))}
      </div>
      {/* Legend */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-2 gap-x-4">
        {Object.entries(counts).map(([eng, count]) => {
          const color = ENGINE_COLOR[eng as MySqlStorageEngine] ?? '#1e2940'
          return (
            <div key={eng} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2 h-2 rounded-sm shrink-0" style={{ background: color }} />
                <span className="text-[9px] tracking-wider text-[#475569] truncate">{eng}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="w-14 h-1 rounded bg-[#0d1424] overflow-hidden">
                  <div className="h-full rounded" style={{ width: `${(count / total) * 100}%`, background: color }} />
                </div>
                <span className="text-[9px] tracking-wider text-[#3b5280] w-10 text-right">
                  {count}t
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
