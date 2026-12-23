import { useState, useEffect, useMemo } from 'react'
import { fetchMysqlDetail } from '@/utils/api'
import { cn, formatNumber, formatUptime } from '@/utils/helpers'
import Icon from '@/components/ui/Icon'
import type { MySqlDetailResponse, MySqlDatabase, MySqlTable, MySqlStorageEngine } from '@shared/types'

// ─────────────────────────────────────────────────────────────────────────────
// Sub-componentes
// ─────────────────────────────────────────────────────────────────────────────

const ENGINE_STYLE: Record<MySqlStorageEngine, string> = {
  InnoDB:  'bg-[#0a1628] text-[#60a5fa] border-[#1a3d6b]',
  MyISAM:  'bg-[#1a0a28] text-[#a78bfa] border-[#3d1a5c]',
  MEMORY:  'bg-[#0a1a10] text-[#34d399] border-[#1a4028]',
  CSV:     'bg-[#1a1a0a] text-[#fbbf24] border-[#3d3a00]',
  ARCHIVE: 'bg-[#0f0f0f] text-[#6b7280] border-[#1f1f1f]',
}

const ENGINE_COLOR: Record<MySqlStorageEngine, string> = {
  InnoDB: '#3b82f6', MyISAM: '#8b5cf6', MEMORY: '#10b981', CSV: '#f59e0b', ARCHIVE: '#6b7280',
}

function EngineBadge({ engine }: { engine: MySqlStorageEngine }) {
  return (
    <span className={cn(
      'text-[8px] tracking-widest uppercase font-bold px-1.5 py-0.5 rounded border whitespace-nowrap',
      ENGINE_STYLE[engine]
    )}>
      {engine}
    </span>
  )
}

// ── Engine breakdown ──────────────────────────────────────────────────────────
function EngineBreakdown({ tables }: { tables: MySqlTable[] }) {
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

// ── Tabla de tables con sort y expand ─────────────────────────────────────────
function TablesGrid({ tables }: { tables: MySqlTable[] }) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const [sortKey,  setSortKey]  = useState<'name' | 'rows' | 'dataSizeMb' | 'indexSizeMb'>('dataSizeMb')
  const [sortDir,  setSortDir]  = useState<'asc' | 'desc'>('desc')

  const sorted = useMemo(() => [...tables].sort((a, b) => {
    const av = a[sortKey], bv = b[sortKey]
    if (typeof av === 'number' && typeof bv === 'number')
      return sortDir === 'desc' ? bv - av : av - bv
    return sortDir === 'desc'
      ? String(bv).localeCompare(String(av))
      : String(av).localeCompare(String(bv))
  }), [tables, sortKey, sortDir])

  const toggleSort = (k: typeof sortKey) => {
    if (sortKey === k) setSortDir(d => d === 'desc' ? 'asc' : 'desc')
    else { setSortKey(k); setSortDir('desc') }
  }

  const Th = ({ label, k }: { label: string; k: typeof sortKey }) => (
    <button
      onClick={() => toggleSort(k)}
      className={cn(
        'flex items-center gap-1 text-[8px] tracking-[0.15em] uppercase font-bold transition-colors',
        sortKey === k ? 'text-[#60a5fa]' : 'text-[#3b5280] hover:text-[#475569]'
      )}
    >
      {label}{sortKey === k && <Icon name={sortDir === 'desc' ? 'arrow-down' : 'arrow-up'} size={10} />}
    </button>
  )

  const fmtMb = (mb: number) =>
    mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb.toFixed(1)} MB`

  return (
    <div className="rounded border border-[#1e2940] bg-[#0a0e17] overflow-hidden">
      {/* Head */}
      <div className="grid grid-cols-[1.8fr_80px_80px_80px_90px_130px] gap-2
                      border-b border-[#1e2940] bg-[#060a12] px-4 py-2.5 items-center">
        <Th label="Table"     k="name"        />
        <Th label="Rows"      k="rows"        />
        <Th label="Data"      k="dataSizeMb"  />
        <Th label="Index"     k="indexSizeMb" />
        <span className="text-[8px] tracking-[0.15em] text-[#3b5280] uppercase font-bold">Engine</span>
        <span className="text-[8px] tracking-[0.15em] text-[#3b5280] uppercase font-bold">Collation</span>
      </div>

      {sorted.length === 0 ? (
        <div className="py-10 text-center text-[9px] tracking-wider text-[#2d4060]">
          No tables
        </div>
      ) : sorted.map(t => {
        const isOpen  = expanded === t.name
        const totalMb = t.dataSizeMb + t.indexSizeMb
        const dataPct = totalMb > 0 ? (t.dataSizeMb / totalMb) * 100 : 0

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
              <span className="text-[10px] tracking-wider text-[#475569]">{fmtMb(t.dataSizeMb)}</span>
              <span className="text-[10px] tracking-wider text-[#3b5280]">{fmtMb(t.indexSizeMb)}</span>
              <EngineBadge engine={t.engine} />
              <span className="text-[9px] tracking-wider text-[#2d4060] truncate">{t.collation}</span>
            </div>

            {/* Expand */}
            {isOpen && (
              <div className="bg-[#060a12] border-b border-[#1e2940] px-6 py-4 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Total Size',  value: fmtMb(totalMb) },
                    { label: 'Index Ratio', value: `${((t.indexSizeMb / (totalMb || 1)) * 100).toFixed(0)}%` },
                    { label: 'Engine',      value: t.engine },
                    { label: 'Collation',   value: t.collation },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-[#0a0e17] border border-[#1e2940] rounded p-3">
                      <div className="text-[8px] tracking-[0.15em] text-[#3b5280] uppercase mb-1">{label}</div>
                      <div className="text-[11px] tracking-wider text-[#60a5fa] font-bold truncate">{value}</div>
                    </div>
                  ))}
                </div>
                {/* Data vs Index bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[8px] tracking-wider text-[#2d4060]">
                    <span>Data — {fmtMb(t.dataSizeMb)}</span>
                    <span>Index — {fmtMb(t.indexSizeMb)}</span>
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
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function Skeleton() {
  return (
    <div className="space-y-5 animate-pulse" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <div className="w-28 h-4 rounded bg-[#1e2940]" />
          <div className="w-40 h-3 rounded bg-[#1e2940]" />
        </div>
        <div className="flex gap-2">
          <div className="w-20 h-10 rounded bg-[#1e2940]" />
          <div className="w-20 h-10 rounded bg-[#1e2940]" />
        </div>
      </div>
      <div className="flex gap-4">
        <div className="w-44 shrink-0 space-y-1.5">
          {[...Array(4)].map((_, i) => <div key={i} className="h-14 rounded bg-[#0d1424]" />)}
        </div>
        <div className="flex-1 space-y-3">
          <div className="h-12 rounded bg-[#0d1424]" />
          <div className="h-28 rounded bg-[#0d1424]" />
          <div className="h-64 rounded bg-[#0d1424]" />
        </div>
      </div>
    </div>
  )
}

// ── Page principal ────────────────────────────────────────────────────────────
export default function MySQLPage() {
  const [detail,   setDetail]   = useState<MySqlDetailResponse | null>(null)
  const [loading,  setLoading]  = useState(true)
  const [selected, setSelected] = useState<string | null>(null)

  const load = async () => {
    try {
      const d = await fetchMysqlDetail()
      setDetail(d)
      if (!selected && d.databases?.length > 0) setSelected(d.databases[0].name)
    } catch (err) {
      console.error('MySQL detail error:', err)
    }
  }

  useEffect(() => {
    load().finally(() => setLoading(false))
    window.addEventListener('dbm:refresh', load)
    return () => window.removeEventListener('dbm:refresh', load)
  }, [])

  const activeDb: MySqlDatabase | undefined =
    detail?.databases.find(db => db.name === selected)

  const fmtMb = (mb: number) =>
    mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(1)} MB`

  if (loading) return <Skeleton />

  if (!detail) {
    return (
      <div className="py-16 text-center text-[9px] tracking-wider text-[#2d4060]"
        style={{ fontFamily: "'JetBrains Mono', monospace" }}>
        Could not load MySQL data · check backend connection
      </div>
    )
  }

  return (
    <div className="space-y-5" style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-[11px] tracking-[0.2em] text-[#60a5fa] uppercase font-bold">MySQL</span>
            <span className="text-[8px] tracking-wider text-[#2d4060] px-1.5 py-0.5
                            rounded border border-[#1e2940]">
              v{detail.version}
            </span>
            {/* Uptime pill */}
            <span className="text-[8px] tracking-wider text-[#10b981] px-1.5 py-0.5
                            rounded border border-[#0a2d1e] bg-[#040e0a]">
              <Icon name="dot" size={8} /> online
            </span>
          </div>
          <p className="text-[8px] tracking-wider text-[#2d4060]">
            uptime: {formatUptime(detail.uptime)}
          </p>
        </div>
        {/* Summary pills */}
        <div className="flex gap-2 shrink-0">
          {[
            { label: 'Databases', value: detail.totalDatabases },
            { label: 'Tables',    value: detail.totalTables    },
          ].map(({ label, value }) => (
            <div key={label}
              className="text-right px-3 py-1.5 rounded border border-[#1e2940] bg-[#0a0e17]">
              <div className="text-[14px] font-bold tracking-tight text-[#60a5fa]">{value}</div>
              <div className="text-[7px] tracking-[0.15em] text-[#3b5280] uppercase">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Layout: sidebar + content ── */}
      <div className="flex gap-4">

        {/* DB sidebar */}
        <div className="w-44 shrink-0 space-y-0.5">
          <div className="text-[8px] tracking-[0.2em] text-[#2d4060] uppercase px-2 mb-2">
            Databases
          </div>
          {detail.databases.map(db => {
            const active = db.name === selected
            return (
              <button
                key={db.name}
                onClick={() => setSelected(db.name)}
                className={cn(
                  'w-full text-left px-3 py-2.5 rounded border transition-all duration-150',
                  active
                    ? 'border-[#1a3d6b] bg-[#0a1628] border-l-2 border-l-[#3b82f6]'
                    : 'border-transparent hover:border-[#1e2940] hover:bg-[#0d1424]'
                )}
              >
                <div className="text-[10px] tracking-wider text-[#64748b] truncate font-mono">
                  {db.name}
                </div>
                <div className="flex justify-between mt-0.5">
                  <span className="text-[8px] text-[#2d4060]">{db.tables.length} tables</span>
                  <span className="text-[8px] text-[#3b5280]">{fmtMb(db.sizeMb)}</span>
                </div>
              </button>
            )
          })}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 space-y-4">
          {activeDb ? (
            <>
              {/* DB info bar */}
              <div className="flex items-center flex-wrap gap-3 px-4 py-3
                              rounded border border-[#1e2940] bg-[#0a0e17]">
                <span className="text-[12px] tracking-wider text-[#e2e8f0] font-bold font-mono">
                  {activeDb.name}
                </span>
                <span className="text-[8px] tracking-wider text-[#2d4060]">
                  charset: {activeDb.charset}
                </span>
                <span className="text-[8px] tracking-wider text-[#2d4060]">
                  collation: {activeDb.collation}
                </span>
                <span className="ml-auto text-[8px] tracking-widest uppercase text-[#3b5280]">
                  {activeDb.tables.length} tables · {fmtMb(activeDb.sizeMb)}
                </span>
              </div>

              {/* Engine breakdown */}
              {activeDb.tables.length > 0 && (
                <EngineBreakdown tables={activeDb.tables} />
              )}

              {/* Tables */}
              <TablesGrid tables={activeDb.tables} />
            </>
          ) : (
            <div className="py-20 text-center text-[9px] tracking-wider text-[#2d4060]">
              <Icon name="arrow-left" size={12} /> Select a database
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
