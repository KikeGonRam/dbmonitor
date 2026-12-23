import { useState, useEffect, useMemo, useCallback } from 'react'
import { fetchMongoDetail } from '@/utils/api'
import { cn, formatNumber, formatUptime } from '@/utils/helpers'
import Icon from '@/components/ui/Icon'
import type { MongoDetailResponse, MongoDatabase, MongoCollection } from '@shared/types'

// ─────────────────────────────────────────────────────────────────────────────
// Sub-componentes
// ─────────────────────────────────────────────────────────────────────────────

function CappedBadge({ capped }: { capped: boolean }) {
  if (!capped) return <span className="text-[9px] text-[#1e2940]">—</span>
  return (
    <span className="text-[8px] tracking-widest uppercase font-bold px-1.5 py-0.5 rounded border
                     bg-[#1a0f00] text-[#f59e0b] border-[#3d2800]">
      capped
    </span>
  )
}

function formatDocSize(bytes: number): string {
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(2)} MB`
  if (bytes >= 1_024)     return `${(bytes / 1_024).toFixed(1)} KB`
  return `${bytes} B`
}

// ── AvgDocSize mini barra ─────────────────────────────────────────────────────
function DocSizeBar({ bytes, maxBytes }: { bytes: number; maxBytes: number }) {
  const pct   = maxBytes > 0 ? Math.min((bytes / maxBytes) * 100, 100) : 0
  const color = bytes > 102_400 ? '#ef4444' : bytes > 10_240 ? '#f59e0b' : '#3b82f6'
  return (
    <div className="flex items-center gap-2">
      <div className="w-14 h-1 rounded bg-[#0d1424] overflow-hidden shrink-0">
        <div className="h-full rounded" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-[9px] tracking-wider font-bold" style={{ color }}>
        {formatDocSize(bytes)}
      </span>
    </div>
  )
}

// ── Storage distribution bar ──────────────────────────────────────────────────
const DB_COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#6b7280']

function DbStorageBar({ databases }: { databases: MongoDatabase[] }) {
  const total = databases.reduce((s, db) => s + db.sizeMb, 0) || 1
  const fmtMb = (mb: number) =>
    mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(1)} MB`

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
            title={`${db.name}: ${fmtMb(db.sizeMb)}`}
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
                {fmtMb(db.sizeMb)}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Collections table ─────────────────────────────────────────────────────────
type CollSortKey = 'name' | 'documentCount' | 'avgDocSizeBytes' | 'totalSizeMb' | 'indexes' | 'capped'

function CollectionsGrid({ collections }: { collections: MongoCollection[] }) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const [sortKey,  setSortKey]  = useState<CollSortKey>('totalSizeMb')
  const [sortDir,  setSortDir]  = useState<'asc' | 'desc'>('desc')

  const maxAvgDoc = useMemo(
    () => Math.max(...collections.map(c => c.avgDocSizeBytes), 1),
    [collections]
  )

  const sorted = useMemo(() => [...collections].sort((a, b) => {
    const av = a[sortKey], bv = b[sortKey]
    if (typeof av === 'boolean' && typeof bv === 'boolean')
      return sortDir === 'desc' ? Number(bv) - Number(av) : Number(av) - Number(bv)
    if (typeof av === 'number' && typeof bv === 'number')
      return sortDir === 'desc' ? bv - av : av - bv
    return sortDir === 'desc'
      ? String(bv).localeCompare(String(av))
      : String(av).localeCompare(String(bv))
  }), [collections, sortKey, sortDir])

  const toggleSort = (k: CollSortKey) => {
    if (sortKey === k) setSortDir(d => d === 'desc' ? 'asc' : 'desc')
    else { setSortKey(k); setSortDir('desc') }
  }

  const Th = ({ label, k }: { label: string; k: CollSortKey }) => (
    <button
      onClick={() => toggleSort(k)}
      className={cn(
        'flex items-center gap-1 text-[8px] tracking-[0.15em] uppercase font-bold transition-colors',
        sortKey === k ? 'text-[#10b981]' : 'text-[#3b5280] hover:text-[#475569]'
      )}
    >
      {label}{sortKey === k && <Icon name={sortDir === 'desc' ? 'arrow-down' : 'arrow-up'} size={10} />}
    </button>
  )

  const fmtMb = (mb: number) =>
    mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(1)} MB`

  return (
    <div className="rounded border border-[#1e2940] bg-[#0a0e17] overflow-hidden">
      {/* Head */}
      <div className="grid grid-cols-[1.6fr_90px_160px_90px_65px_80px] gap-2
                      border-b border-[#1e2940] bg-[#060a12] px-4 py-2.5 items-center">
        <Th label="Collection"   k="name"            />
        <Th label="Docs"         k="documentCount"   />
        <Th label="Avg Doc Size" k="avgDocSizeBytes" />
        <Th label="Size"         k="totalSizeMb"     />
        <Th label="Idx"          k="indexes"         />
        <Th label="Capped"       k="capped"          />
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
                {fmtMb(col.totalSizeMb)}
              </span>
              <span className="text-[10px] tracking-wider text-[#3b5280]">
                {col.indexes}
              </span>
              <CappedBadge capped={col.capped} />
            </div>

            {/* Expand */}
            {isOpen && (
              <div className="bg-[#060a12] border-b border-[#1e2940] px-6 py-4 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Documents',     value: formatNumber(col.documentCount)    },
                    { label: 'Avg Doc Size',  value: formatDocSize(col.avgDocSizeBytes) },
                    { label: 'Total Size',    value: fmtMb(col.totalSizeMb)             },
                    { label: 'Indexes',       value: String(col.indexes)                },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-[#0a0e17] border border-[#1e2940] rounded p-3">
                      <div className="text-[8px] tracking-[0.15em] text-[#3b5280] uppercase mb-1">
                        {label}
                      </div>
                      <div className="text-[11px] tracking-wider text-[#10b981] font-bold truncate">
                        {value}
                      </div>
                    </div>
                  ))}
                </div>
                {/* Estimated note */}
                <div className="px-3 py-2 rounded bg-[#0a0e17] border border-[#1e2940]">
                  <span className="text-[8px] tracking-wider text-[#2d4060]">
                    Estimated raw data:{' '}
                    <span className="text-[#3b5280]">
                      {formatDocSize(col.avgDocSizeBytes * col.documentCount)}
                    </span>
                    {col.capped && (
                      <span className="ml-3 text-[#f59e0b]">
                        · Capped — circular buffer, size-bounded
                      </span>
                    )}
                  </span>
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
          <div className="w-32 h-4 rounded bg-[#1e2940]" />
          <div className="w-40 h-3 rounded bg-[#1e2940]" />
        </div>
        <div className="flex gap-2">
          <div className="w-24 h-10 rounded bg-[#1e2940]" />
          <div className="w-24 h-10 rounded bg-[#1e2940]" />
        </div>
      </div>
      <div className="h-28 rounded bg-[#0d1424]" />
      <div className="flex gap-4">
        <div className="w-44 shrink-0 space-y-1.5">
          {[...Array(4)].map((_, i) => <div key={i} className="h-14 rounded bg-[#0d1424]" />)}
        </div>
        <div className="flex-1 space-y-3">
          <div className="h-12 rounded bg-[#0d1424]" />
          <div className="h-64 rounded bg-[#0d1424]" />
        </div>
      </div>
    </div>
  )
}

// ── Page principal ────────────────────────────────────────────────────────────
export default function MongoPage() {
  const [detail,   setDetail]   = useState<MongoDetailResponse | null>(null)
  const [loading,  setLoading]  = useState(true)
  const [selected, setSelected] = useState<string | null>(null)
  const [error,    setError]    = useState<string | null>(null)

  const load = useCallback(async () => {
    setError(null)
    try {
      const d = await fetchMongoDetail()
      setDetail(d)
      if (d.databases?.length > 0) {
        setSelected(prev => prev ?? d.databases[0].name)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load MongoDB detail')
      console.error('MongoDB detail error:', err)
    }
  }, [])

  useEffect(() => {
    load().finally(() => setLoading(false))
    window.addEventListener('dbm:refresh', load)
    return () => window.removeEventListener('dbm:refresh', load)
  }, [load])

  const activeDb: MongoDatabase | undefined =
    detail?.databases.find(db => db.name === selected)

  const fmtMb = (mb: number) =>
    mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(1)} MB`

  if (loading) return <Skeleton />

  if (!detail) {
    return (
      <div className="py-16 text-center text-[9px] tracking-wider text-[#2d4060]"
        style={{ fontFamily: "'JetBrains Mono', monospace" }}>
        Could not load MongoDB data · check backend connection
      </div>
    )
  }

  return (
    <div className="space-y-5" style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-[11px] tracking-[0.2em] text-[#10b981] uppercase font-bold">
              MongoDB
            </span>
            <span className="text-[8px] tracking-wider text-[#2d4060] px-1.5 py-0.5
                            rounded border border-[#1e2940]">
              v{detail.version}
            </span>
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
            { label: 'Databases',   value: detail.totalDatabases   },
            { label: 'Collections', value: detail.totalCollections },
          ].map(({ label, value }) => (
            <div key={label}
              className="text-right px-3 py-1.5 rounded border border-[#1e2940] bg-[#0a0e17]">
              <div className="text-[14px] font-bold tracking-tight text-[#10b981]">{value}</div>
              <div className="text-[7px] tracking-[0.15em] text-[#3b5280] uppercase">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Storage distribution ── */}
      <DbStorageBar databases={detail.databases} />

      {error && (
        <div className="rounded border px-4 py-2 text-[9px] tracking-wider"
          style={{ borderColor: 'var(--danger-border)', background: 'var(--danger-bg)', color: 'var(--danger)' }}>
          Mongo detail request failed: {error}
        </div>
      )}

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
                    ? 'border-[#0a2d1e] bg-[#040e0a] border-l-2 border-l-[#10b981]'
                    : 'border-transparent hover:border-[#1e2940] hover:bg-[#0d1424]'
                )}
              >
                <div className="text-[10px] tracking-wider text-[#64748b] truncate font-mono">
                  {db.name}
                </div>
                <div className="flex justify-between mt-0.5">
                  <span className="text-[8px] text-[#2d4060]">{db.collectionCount} coll.</span>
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
              {/* DB header */}
              <div className="flex items-center flex-wrap gap-3 px-4 py-3
                              rounded border border-[#1e2940] bg-[#0a0e17]">
                <span className="text-[12px] tracking-wider text-[#e2e8f0] font-bold font-mono">
                  {activeDb.name}
                </span>
                <span className="ml-auto text-[8px] tracking-widest uppercase text-[#3b5280]">
                  {activeDb.collectionCount} collections · {fmtMb(activeDb.sizeMb)}
                </span>
              </div>

              {/* Collections */}
              <CollectionsGrid collections={activeDb.collections} />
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
