import { useState, useEffect, useCallback, useMemo, memo } from 'react'
import EmptyState            from '@/components/ui/EmptyState'
import Icon                  from '@/components/ui/Icon'
import { WithErrorBoundary } from '@/components/ui/ErrorBoundary'
import { fetchConnections }  from '@/utils/api'
import type { DbConnection } from '@shared/types'

// ── Status badge ──────────────────────────────────────────────────────────
const StatusBadge = memo(function StatusBadge({ status }: { status: DbConnection['status'] }) {
  const map = {
    active:   { bg: 'var(--danger-bg)',   color: 'var(--danger)'  },
    sleeping: { bg: 'var(--bg-elevated)', color: 'var(--text-faint)' },
    waiting:  { bg: 'var(--warning-bg)',  color: 'var(--warning)' },
  }
  const s = map[status]
  return (
    <span
      className="px-1.5 py-0.5 rounded text-[8px] tracking-widest uppercase font-bold"
      style={{ background: s.bg, color: s.color }}
    >
      {status}
    </span>
  )
})

// ── Duration formatter ────────────────────────────────────────────────────
function fmtTime(s: number): string {
  if (s >= 3600) return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`
  if (s >= 60)   return `${Math.floor(s / 60)}m ${s % 60}s`
  return `${s}s`
}

// ── Connection row ────────────────────────────────────────────────────────
const ConnectionRow = memo(function ConnectionRow({ conn }: { conn: DbConnection }) {
  const isLong = conn.timeSeconds > 300
  return (
    <tr
      className="border-b transition-colors duration-100"
      style={{ borderColor: 'var(--border)' }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}
    >
      <td className="px-3 py-2.5">
        <span
          className="text-[9px] font-bold tracking-wide"
          style={{ color: 'var(--text-primary)' }}
        >
          {conn.user}
        </span>
      </td>
      <td className="px-3 py-2.5 text-[9px]" style={{ color: 'var(--text-muted)' }}>
        {conn.host}
      </td>
      <td className="px-3 py-2.5 text-[9px]" style={{ color: 'var(--text-muted)' }}>
        {conn.database || <span style={{ color: 'var(--text-ghost)' }}>—</span>}
      </td>
      <td className="px-3 py-2.5 text-[9px]" style={{ color: 'var(--text-muted)' }}>
        {conn.command}
      </td>
      <td className="px-3 py-2.5">
        <span
          className="text-[9px] font-bold tabular-nums"
          style={{ color: isLong ? 'var(--warning)' : 'var(--text-muted)' }}
        >
          {fmtTime(conn.timeSeconds)}
        </span>
      </td>
      <td className="px-3 py-2.5">
        <StatusBadge status={conn.status} />
      </td>
    </tr>
  )
})

// ── Stat card ─────────────────────────────────────────────────────────────
function StatCard({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div
      className="rounded border p-4"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
    >
      <div
        className="text-2xl font-bold tabular-nums leading-none mb-1"
        style={{ color: color ?? 'var(--accent-bright)' }}
      >
        {value}
      </div>
      <div
        className="text-[8px] tracking-[0.15em] uppercase"
        style={{ color: 'var(--text-faint)' }}
      >
        {label}
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────
export default function ConnectionsPage() {
  const [conns,   setConns]   = useState<DbConnection[]>([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)
  const [statusF, setStatusF] = useState<'all' | DbConnection['status']>('all')
  const [search,  setSearch]  = useState('')

  const load = useCallback(async () => {
    setError(null)
    try { setConns(await fetchConnections()) }
    catch (e) { setError(e instanceof Error ? e.message : 'Failed to load connections') }
    finally   { setLoading(false) }
  }, [])

  useEffect(() => {
    void load()
    const h = () => void load()
    window.addEventListener('dbm:refresh', h)
    return () => window.removeEventListener('dbm:refresh', h)
  }, [load])

  const stats = useMemo(() => ({
    total:    conns.length,
    active:   conns.filter(c => c.status === 'active').length,
    sleeping: conns.filter(c => c.status === 'sleeping').length,
    waiting:  conns.filter(c => c.status === 'waiting').length,
  }), [conns])

  const filtered = useMemo(() =>
    conns.filter(c => {
      const matchStatus = statusF === 'all' || c.status === statusF
      const q = search.toLowerCase()
      const matchSearch = !q
        || c.user.toLowerCase().includes(q)
        || c.host.toLowerCase().includes(q)
        || c.database.toLowerCase().includes(q)
        || c.command.toLowerCase().includes(q)
      return matchStatus && matchSearch
    }),
    [conns, statusF, search]
  )

  const BTN = 'px-2 py-1 rounded border text-[8px] tracking-widest uppercase font-bold transition-all duration-150'

  return (
    <WithErrorBoundary>
      <div className="space-y-5" role="main" aria-label="Connections">

        {/* Header */}
        <div className="flex items-baseline gap-3">
          <h1
            className="text-[11px] tracking-[0.2em] uppercase font-bold"
            style={{ color: 'var(--accent-bright)' }}
          >
            Connections
          </h1>
          <span className="text-[8px] tracking-wider" style={{ color: 'var(--text-ghost)' }}>
            live · auto-refresh 3s
          </span>
        </div>

        {/* Stat cards */}
        {!loading && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="Total"    value={stats.total}    color="var(--accent-bright)" />
            <StatCard label="Active"   value={stats.active}   color="var(--danger)" />
            <StatCard label="Sleeping" value={stats.sleeping} color="var(--text-muted)" />
            <StatCard label="Waiting"  value={stats.waiting}  color="var(--warning)" />
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search user, host, db…"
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
            aria-label="Search connections"
          />

          <div className="flex gap-1">
            {(['all', 'active', 'sleeping', 'waiting'] as const).map(s => (
              <button
                key={s}
                onClick={() => setStatusF(s)}
                className={BTN}
                style={statusF === s
                  ? { background: 'var(--accent-active)', borderColor: 'var(--accent)', color: 'var(--accent-bright)' }
                  : { background: 'transparent', borderColor: 'var(--border)', color: 'var(--text-faint)' }
                }
              >
                {s}
              </button>
            ))}
          </div>

          <span
            className="text-[8px] tracking-wider ml-auto"
            style={{ color: 'var(--text-ghost)' }}
          >
            {filtered.length} / {conns.length}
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
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="h-10 rounded animate-pulse"
                style={{ background: 'var(--bg-elevated)' }}
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Icon name="ban" size={32} />}
            title="No connections"
            message={search || statusF !== 'all' ? 'No results match current filters.' : 'No active connections.'}
            action={search || statusF !== 'all'
              ? { label: 'Clear filters', onClick: () => { setSearch(''); setStatusF('all') } }
              : undefined
            }
          />
        ) : (
          <div
            className="rounded border overflow-hidden"
            style={{ borderColor: 'var(--border)' }}
          >
            <div className="overflow-x-auto">
              <table className="w-full" role="table" aria-label="Active connections">
                <thead>
                  <tr style={{ background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
                    {['User', 'Host', 'Database', 'Command', 'Time', 'Status'].map(h => (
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
                  {filtered.map(c => <ConnectionRow key={c.id} conn={c} />)}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </WithErrorBoundary>
  )
}
