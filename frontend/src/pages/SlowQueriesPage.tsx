import { useState, useEffect, useCallback, useMemo, memo } from 'react'
import EmptyState from '@/components/ui/EmptyState'
import Icon from '@/components/ui/Icon'
import { WithErrorBoundary } from '@/components/ui/ErrorBoundary'
import { fetchSlowQueries } from '@/utils/api'
import { formatMs, formatTimestamp } from '@/utils/helpers'
import type { SlowQuery } from '@shared/types'

const StatusBadge = memo(function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    active: { bg: 'var(--danger-bg)', color: 'var(--danger)' },
    completed: { bg: 'var(--success-bg)', color: 'var(--success)' },
    killed: { bg: 'var(--warning-bg)', color: 'var(--warning)' },
  }
  const s = map[status.toLowerCase()] ?? { bg: 'var(--bg-elevated)', color: 'var(--text-faint)' }
  return (
    <span
      className="px-1.5 py-0.5 rounded text-[8px] tracking-widest uppercase font-bold"
      style={{ background: s.bg, color: s.color }}
    >
      {status}
    </span>
  )
})

const DurationBadge = memo(function DurationBadge({ ms }: { ms: number }) {
  const color = ms > 5000 ? 'var(--danger)' : ms > 2000 ? 'var(--warning)' : 'var(--success)'
  const bg = ms > 5000 ? 'var(--danger-bg)' : ms > 2000 ? 'var(--warning-bg)' : 'var(--success-bg)'
  return (
    <span
      className="px-1.5 py-0.5 rounded text-[8px] font-bold tabular-nums"
      style={{ background: bg, color }}
    >
      {formatMs(ms)}
    </span>
  )
})

const QueryRow = memo(function QueryRow({ query }: { query: SlowQuery }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <>
      <tr
        className="border-b cursor-pointer transition-colors duration-100"
        style={{ borderColor: 'var(--border)' }}
        onClick={() => setExpanded(e => !e)}
        onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)')}
        onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = '')}
        aria-expanded={expanded}
      >
        <td className="px-3 py-2.5 text-[9px]" style={{ color: 'var(--text-muted)' }}>
          {formatTimestamp(query.executedAt)}
        </td>
        <td className="px-3 py-2.5 max-w-[240px]">
          <code className="text-[9px] truncate block" style={{ color: 'var(--text-primary)' }}>
            {query.query.slice(0, 80)}{query.query.length > 80 ? '…' : ''}
          </code>
        </td>
        <td className="px-3 py-2.5 text-[9px]" style={{ color: 'var(--text-muted)' }}>{query.user}</td>
        <td className="px-3 py-2.5 text-[9px]" style={{ color: 'var(--text-muted)' }}>{query.database}</td>
        <td className="px-3 py-2.5"><DurationBadge ms={query.durationMs} /></td>
        <td className="px-3 py-2.5"><StatusBadge status={query.status} /></td>
        <td className="px-3 py-2.5 text-[10px] text-center" style={{ color: 'var(--text-ghost)' }}>
          <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={10} />
        </td>
      </tr>
      {expanded && (
        <tr style={{ background: 'var(--bg-elevated)' }}>
          <td colSpan={7} className="px-4 py-3">
            <div className="rounded border p-3" style={{ borderColor: 'var(--border)' }}>
              <p className="text-[8px] tracking-widest uppercase mb-1.5" style={{ color: 'var(--text-ghost)' }}>
                Full Query
              </p>
              <code
                className="text-[9px] leading-relaxed whitespace-pre-wrap break-all block"
                style={{ color: 'var(--text-secondary)' }}
              >
                {query.query}
              </code>
            </div>
          </td>
        </tr>
      )}
    </>
  )
})

export default function SlowQueriesPage() {
  const [queries, setQueries] = useState<SlowQuery[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusF, setStatusF] = useState('all')
  const [durationF, setDurationF] = useState('all')

  const load = useCallback(async () => {
    setError(null)
    try {
      setQueries(await fetchSlowQueries())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
    const h = () => void load()
    window.addEventListener('dbm:refresh', h)
    return () => window.removeEventListener('dbm:refresh', h)
  }, [load])

  const filtered = useMemo(
    () =>
      queries.filter(q => {
        const ms = search.toLowerCase()
        const matchSearch = !ms || q.query.toLowerCase().includes(ms) || q.user.toLowerCase().includes(ms)
        const matchStatus = statusF === 'all' || q.status.toLowerCase() === statusF
        const matchDuration =
          durationF === 'all' ||
          (durationF === 'gt5000' && q.durationMs > 5000) ||
          (durationF === 'gt2000' && q.durationMs > 2000) ||
          (durationF === 'lt2000' && q.durationMs <= 2000)
        return matchSearch && matchStatus && matchDuration
      }),
    [queries, search, statusF, durationF]
  )

  const BTN =
    'px-2 py-1 rounded border text-[8px] tracking-widest uppercase font-bold transition-all duration-150'

  return (
    <WithErrorBoundary>
      <div className="space-y-4" role="main" aria-label="Slow Queries">
        <div className="flex items-baseline gap-3">
          <h1 className="text-[11px] tracking-[0.2em] uppercase font-bold" style={{ color: 'var(--accent-bright)' }}>
            Slow Queries
          </h1>
          <span className="text-[8px] tracking-wider" style={{ color: 'var(--text-ghost)' }}>
            threshold: 1500ms
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search query or user…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 min-w-[180px] max-w-xs px-3 py-1.5 rounded border text-[9px] tracking-wider outline-none"
            style={{
              background: 'var(--bg-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--text-primary)',
            }}
            onFocus={e => ((e.target as HTMLElement).style.borderColor = 'var(--border-focus)')}
            onBlur={e => ((e.target as HTMLElement).style.borderColor = 'var(--border)')}
            aria-label="Search queries"
          />

          <div className="flex gap-1">
            {['all', 'active', 'completed', 'killed'].map(s => (
              <button
                key={s}
                onClick={() => setStatusF(s)}
                className={BTN}
                style={
                  statusF === s
                    ? {
                        background: 'var(--accent-active)',
                        borderColor: 'var(--accent)',
                        color: 'var(--accent-bright)',
                      }
                    : {
                        background: 'transparent',
                        borderColor: 'var(--border)',
                        color: 'var(--text-faint)',
                      }
                }
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex gap-1">
            {[
              { key: 'all', label: 'All' },
              { key: 'gt5000', label: '>5s' },
              { key: 'gt2000', label: '>2s' },
              { key: 'lt2000', label: '<2s' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setDurationF(key)}
                className={BTN}
                style={
                  durationF === key
                    ? {
                        background: 'var(--accent-active)',
                        borderColor: 'var(--accent)',
                        color: 'var(--accent-bright)',
                      }
                    : {
                        background: 'transparent',
                        borderColor: 'var(--border)',
                        color: 'var(--text-faint)',
                      }
                }
              >
                {label}
              </button>
            ))}
          </div>

          <span className="text-[8px] tracking-wider ml-auto" style={{ color: 'var(--text-ghost)' }}>
            {filtered.length} / {queries.length} queries
          </span>
        </div>

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-10 rounded animate-pulse" style={{ background: 'var(--bg-elevated)' }} />
            ))}
          </div>
        ) : error ? (
          <div
            className="rounded border px-4 py-3 text-[9px]"
            style={{ borderColor: 'var(--danger-border)', background: 'var(--danger-bg)', color: 'var(--danger)' }}
          >
            {error}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Icon name="target" size={32} />}
            title="No slow queries"
            message={
              search || statusF !== 'all' || durationF !== 'all'
                ? 'No results match the current filters.'
                : 'All queries running within threshold.'
            }
            action={
              search || statusF !== 'all' || durationF !== 'all'
                ? {
                    label: 'Clear filters',
                    onClick: () => {
                      setSearch('')
                      setStatusF('all')
                      setDurationF('all')
                    },
                  }
                : undefined
            }
          />
        ) : (
          <div className="rounded border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
            <div className="overflow-x-auto">
              <table className="w-full" role="table" aria-label="Slow queries list">
                <thead>
                  <tr style={{ background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
                    {['Timestamp', 'Query', 'User', 'Database', 'Duration', 'Status', ''].map(h => (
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
                  {filtered.map((q, i) => <QueryRow key={q.id ?? String(i)} query={q} />)}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </WithErrorBoundary>
  )
}
