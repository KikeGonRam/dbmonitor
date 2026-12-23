import { useState, useEffect, useCallback, useMemo, memo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import EmptyState            from '@/components/ui/EmptyState'
import Icon                  from '@/components/ui/Icon'
import { WithErrorBoundary } from '@/components/ui/ErrorBoundary'
import { fetchStorage }      from '@/utils/api'
import { formatBytes }       from '@/utils/helpers'
import type { DatabaseStorage } from '@shared/types'

// ── Progress bar ──────────────────────────────────────────────────────────
function StorageBar({ used, total }: { used: number; total: number }) {
  const pct   = total > 0 ? Math.min((used / total) * 100, 100) : 0
  const color = pct > 85 ? 'var(--danger)' : pct > 65 ? 'var(--warning)' : 'var(--success)'
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[8px] tabular-nums" style={{ color }}>
          {pct.toFixed(1)}%
        </span>
        <span className="text-[8px] tabular-nums" style={{ color: 'var(--text-ghost)' }}>
          {formatBytes(used)} / {formatBytes(total)}
        </span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-elevated)' }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  )
}

// ── DB row ────────────────────────────────────────────────────────────────
const DbRow = memo(function DbRow({ db }: { db: DatabaseStorage }) {
  return (
    <tr
      className="border-b transition-colors duration-100"
      style={{ borderColor: 'var(--border)' }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}
    >
      <td className="px-3 py-3">
        <span className="text-[10px] font-bold tracking-wide" style={{ color: 'var(--text-primary)' }}>
          {db.name}
        </span>
      </td>
      <td className="px-3 py-3">
        <span className="text-[9px] tabular-nums" style={{ color: 'var(--accent-bright)' }}>
          {formatBytes(db.sizeMb)}
        </span>
      </td>
      <td className="px-3 py-3 text-[9px]" style={{ color: 'var(--text-muted)' }}>
        {db.tables != null
          ? `${db.tables} tables`
          : db.collections != null
            ? `${db.collections} collections`
            : '—'
        }
      </td>
      <td className="px-3 py-3">
        <span
          className="px-1.5 py-0.5 rounded text-[8px] tracking-widest uppercase font-bold"
          style={{
            background: db.engine === 'mysql' ? 'var(--mysql-bg)' : 'var(--mongodb-bg)',
            color:      db.engine === 'mysql' ? 'var(--mysql)'    : 'var(--mongodb)',
          }}
        >
          {db.engine}
        </span>
      </td>
      <td className="px-3 py-3 min-w-[160px]">
        <StorageBar used={db.sizeMb} total={db.sizeMb * 1.5} />
      </td>
    </tr>
  )
})

// ── Summary card ─────────────────────────────────────────────────────────
function SummaryCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div
      className="rounded border p-4"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
    >
      <div className="text-2xl font-bold leading-none mb-1" style={{ color: 'var(--accent-bright)' }}>
        {value}
      </div>
      <div className="text-[8px] tracking-[0.15em] uppercase" style={{ color: 'var(--text-faint)' }}>
        {label}
      </div>
      {sub && (
        <div className="text-[8px] tracking-wider mt-1" style={{ color: 'var(--text-ghost)' }}>
          {sub}
        </div>
      )}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────
export default function StoragePage() {
  const [dbs,     setDbs]     = useState<DatabaseStorage[]>([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)
  const [search,  setSearch]  = useState('')
  const [sortBy,  setSortBy]  = useState<'size' | 'name'>('size')

  const load = useCallback(async () => {
    setError(null)
    try { setDbs(await fetchStorage()) }
    catch (e) { setError(e instanceof Error ? e.message : 'Failed to load storage') }
    finally   { setLoading(false) }
  }, [])

  useEffect(() => {
    void load()
    const h = () => void load()
    window.addEventListener('dbm:refresh', h)
    return () => window.removeEventListener('dbm:refresh', h)
  }, [load])

  const totalMb  = useMemo(() => dbs.reduce((acc, d) => acc + d.sizeMb, 0), [dbs])
  const largest  = useMemo(() => dbs.reduce((a, b) => a.sizeMb > b.sizeMb ? a : b, dbs[0]), [dbs])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return dbs
      .filter(d => !q || d.name.toLowerCase().includes(q))
      .sort((a, b) => sortBy === 'size' ? b.sizeMb - a.sizeMb : a.name.localeCompare(b.name))
  }, [dbs, search, sortBy])

  const chartData = useMemo(() =>
    [...dbs]
      .sort((a, b) => b.sizeMb - a.sizeMb)
      .slice(0, 10)
      .map(d => ({
        name:   d.name.length > 12 ? d.name.slice(0, 12) + '…' : d.name,
        sizeMb: parseFloat(d.sizeMb.toFixed(1)),
        engine: d.engine,
      })),
    [dbs]
  )

  const tooltipStyle = {
    contentStyle: {
      background:   'var(--bg-surface)',
      border:       '1px solid var(--border)',
      borderRadius: '4px',
      fontSize:     '10px',
      fontFamily:   "'JetBrains Mono', monospace",
      color:        'var(--text-secondary)',
      padding:      '8px 12px',
    },
    labelStyle: { color: 'var(--accent-bright)', marginBottom: 4 },
    itemStyle:  { color: 'var(--accent)', padding: '1px 0' },
  }

  const BTN = 'px-2 py-1 rounded border text-[8px] tracking-widest uppercase font-bold transition-all duration-150'

  return (
    <WithErrorBoundary>
      <div className="space-y-5" role="main" aria-label="Storage">

        {/* Header */}
        <div className="flex items-baseline gap-3">
          <h1
            className="text-[11px] tracking-[0.2em] uppercase font-bold"
            style={{ color: 'var(--accent-bright)' }}
          >
            Storage
          </h1>
          <span className="text-[8px] tracking-wider" style={{ color: 'var(--text-ghost)' }}>
            by database
          </span>
        </div>

        {/* Summary cards */}
        {!loading && dbs.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <SummaryCard label="Total Used"   value={formatBytes(totalMb)} />
            <SummaryCard label="Databases"    value={String(dbs.length)} />
            <SummaryCard
              label="Largest DB"
              value={largest ? formatBytes(largest.sizeMb) : '—'}
              sub={largest?.name}
            />
          </div>
        )}

        {/* Bar chart */}
        {!loading && chartData.length > 0 && (
          <div
            className="rounded border p-4"
            style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-baseline gap-2 mb-4">
              <span
                className="text-[10px] tracking-[0.15em] uppercase font-bold"
                style={{ color: 'var(--accent-bright)' }}
              >
                Top Databases
              </span>
              <span className="text-[8px] tracking-wider" style={{ color: 'var(--text-ghost)' }}>
                by size · MB
              </span>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.4} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: 'var(--border)' }}
                  tickLine={false}
                />
                <YAxis
                  unit=" MB"
                  tick={{ fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  {...tooltipStyle}
                  formatter={(v: number) => [`${v} MB`, 'Size']}
                />
                <Bar dataKey="sizeMb" name="Size" fill="var(--accent)" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search database…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 min-w-[180px] max-w-xs px-3 py-1.5 rounded border text-[9px]
                       tracking-wider outline-none transition-colors duration-150"
            style={{
              background:  'var(--bg-elevated)',
              borderColor: 'var(--border)',
              color:       'var(--text-primary)',
            }}
            onFocus={e => (e.target as HTMLElement).style.borderColor = 'var(--border-focus)'}
            onBlur={e  => (e.target as HTMLElement).style.borderColor = 'var(--border)'}
            aria-label="Search databases"
          />

          <div className="flex gap-1">
            {(['size', 'name'] as const).map(s => (
              <button
                key={s}
                onClick={() => setSortBy(s)}
                className={BTN}
                style={sortBy === s
                  ? { background: 'var(--accent-active)', borderColor: 'var(--accent)', color: 'var(--accent-bright)' }
                  : { background: 'transparent', borderColor: 'var(--border)', color: 'var(--text-faint)' }
                }
              >
                Sort: {s}
              </button>
            ))}
          </div>

          <span
            className="text-[8px] tracking-wider ml-auto"
            style={{ color: 'var(--text-ghost)' }}
          >
            {filtered.length} databases
          </span>
        </div>

        {/* Error */}
        {error && (
          <div
            className="rounded border px-4 py-3 text-[9px]"
            style={{ borderColor: 'var(--danger-border)', background: 'var(--danger-bg)', color: 'var(--danger)' }}
          >
            {error}
          </div>
        )}

        {/* Table */}
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 rounded animate-pulse" style={{ background: 'var(--bg-elevated)' }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Icon name="storage" size={32} />}
            title="No databases found"
            message={search ? 'No results match the search.' : 'No storage data available.'}
            action={search ? { label: 'Clear search', onClick: () => setSearch('') } : undefined}
          />
        ) : (
          <div className="rounded border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
            <div className="overflow-x-auto">
              <table className="w-full" role="table" aria-label="Storage by database">
                <thead>
                  <tr style={{ background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
                    {['Database', 'Size', 'Objects', 'Engine', 'Usage'].map(h => (
                      <th
                        key={h}
                        className="px-3 py-2 text-left text-[8px] tracking-[0.15em] uppercase font-bold"
                        style={{ color: 'var(--text-faint)' }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(db => <DbRow key={db.name} db={db} />)}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </WithErrorBoundary>
  )
}
