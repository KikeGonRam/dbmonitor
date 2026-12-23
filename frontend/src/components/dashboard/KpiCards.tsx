import { useEffect, useState } from 'react'
import { formatNumber, formatUptime } from '@/utils/helpers'
import Icon from '@/components/ui/Icon'
import type { KpiMetrics } from '@shared/types'

// ── Icons ────────────────────────────────────────────────────────────────
const Icons = {
  Connections: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
      <circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/>
      <circle cx="18" cy="18" r="2"/><circle cx="6" cy="18" r="2"/>
      <path d="M8 6h8M18 8v8M16 18H8M6 16V8"/>
    </svg>
  ),
  Queries: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  ),
  SlowQuery: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
      <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>
    </svg>
  ),
  Storage: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
      <ellipse cx="12" cy="5" rx="9" ry="3"/>
      <path d="M3 5v4c0 1.657 4.03 3 9 3s9-1.343 9-3V5"/>
      <path d="M3 9v4c0 1.657 4.03 3 9 3s9-1.343 9-3V9"/>
      <path d="M3 13v4c0 1.657 4.03 3 9 3s9-1.343 9-3v-4"/>
    </svg>
  ),
  Uptime: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
    </svg>
  ),
}

// ── Variant tokens (CSS vars) ─────────────────────────────────────────────
type CardVariant = 'default' | 'warning' | 'danger' | 'success'

const VARIANT_TOKENS: Record<CardVariant, {
  border: string; accent: string; glow: string; bg: string
}> = {
  default: {
    border: 'var(--border)',
    accent: 'var(--accent-bright)',
    glow:   '0 0 20px color-mix(in srgb, var(--accent-bright) 7%, transparent)',
    bg:     'var(--card-bg)',
  },
  warning: {
    border: 'var(--warning-border)',
    accent: 'var(--warning)',
    glow:   '0 0 20px color-mix(in srgb, var(--warning) 8%, transparent)',
    bg:     'var(--warning-bg)',
  },
  danger: {
    border: 'var(--danger-border)',
    accent: 'var(--danger)',
    glow:   '0 0 20px color-mix(in srgb, var(--danger) 10%, transparent)',
    bg:     'var(--danger-bg)',
  },
  success: {
    border: 'var(--success-border)',
    accent: 'var(--success)',
    glow:   '0 0 20px color-mix(in srgb, var(--success) 7%, transparent)',
    bg:     'var(--success-bg)',
  },
}

interface KpiCardProps {
  label:    string
  value:    string
  subvalue?: string
  icon:     () => JSX.Element
  variant?: CardVariant
  trend?:   'up' | 'down' | 'stable'
  trendPct?: number
  index:    number
}

function KpiCard({ label, value, subvalue, icon: IconComp, variant = 'default', trend, trendPct, index }: KpiCardProps) {
  const [visible, setVisible] = useState(false)
  const t = VARIANT_TOKENS[variant]

  useEffect(() => {
    const id = setTimeout(() => setVisible(true), index * 80)
    return () => clearTimeout(id)
  }, [index])

  return (
    <div
      className="relative rounded border p-4 transition-all duration-500"
      style={{
        borderColor: t.border,
        background:  t.bg,
        boxShadow:   t.glow,
        opacity:     visible ? 1 : 0,
        transform:   visible ? 'translateY(0)' : 'translateY(8px)',
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <span className="p-1.5 rounded border"
          style={{ borderColor: t.border, color: t.accent }}>
          <IconComp />
        </span>

        {trend && trendPct !== undefined && (
          <span className="text-[8px] tracking-wider px-1.5 py-0.5 rounded font-bold"
            style={{
              background: trend === 'up'   ? 'var(--danger-bg)'
                        : trend === 'down' ? 'var(--success-bg)'
                        :                    'var(--bg-elevated)',
              color:      trend === 'up'   ? 'var(--danger)'
                        : trend === 'down' ? 'var(--success)'
                        :                    'var(--text-faint)',
            }}>
            {trend === 'up' ? <Icon name="arrow-up" size={10} /> : trend === 'down' ? <Icon name="arrow-down" size={10} /> : '—'} {trendPct}%
          </span>
        )}
      </div>

      {/* Value */}
      <div className="space-y-1">
        <div className="text-2xl font-bold tracking-tight" style={{ color: t.accent }}>
          {value}
        </div>
        <div className="text-[9px] tracking-[0.15em] uppercase"
          style={{ color: 'var(--text-faint)' }}>
          {label}
        </div>
        {subvalue && (
          <div className="text-[9px] tracking-wider"
            style={{ color: 'var(--text-ghost)' }}>
            {subvalue}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Main export ───────────────────────────────────────────────────────────
interface KpiCardsProps {
  metrics: KpiMetrics | null
  loading: boolean
}

export default function KpiCards({ metrics, loading }: KpiCardsProps) {
  if (loading && !metrics) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="rounded border p-4 h-[110px] animate-pulse"
            style={{ borderColor: 'var(--border)', background: 'var(--card-bg)' }}>
            <div className="w-8 h-8 rounded mb-3" style={{ background: 'var(--border)' }} />
            <div className="w-20 h-6 rounded mb-2" style={{ background: 'var(--border)' }} />
            <div className="w-16 h-3 rounded"      style={{ background: 'var(--bg-elevated)' }} />
          </div>
        ))}
      </div>
    )
  }

  const m = metrics

  const cards: KpiCardProps[] = [
    {
      label:    'Total Connections',
      value:    m ? formatNumber(m.totalConnections) : '—',
      subvalue: m ? `max 200 · ${Math.round((m.totalConnections / 200) * 100)}% used` : undefined,
      icon:     Icons.Connections,
      variant:  m && m.totalConnections > 160 ? 'warning' : 'default',
      trend:    'stable',
      trendPct: 2,
      index:    0,
    },
    {
      label:    'Active Queries',
      value:    m ? formatNumber(m.activeQueries) : '—',
      subvalue: m ? `running right now` : undefined,
      icon:     Icons.Queries,
      variant:  m && m.activeQueries > 20 ? 'warning' : 'success',
      trend:    m && m.activeQueries > 15 ? 'up' : 'down',
      trendPct: 5,
      index:    1,
    },
    {
      label:    'Slow Queries',
      value:    m ? formatNumber(m.slowQueries) : '—',
      subvalue: m ? `> 1500ms threshold` : undefined,
      icon:     Icons.SlowQuery,
      variant:  m && m.slowQueries > 10 ? 'danger' : m && m.slowQueries > 5 ? 'warning' : 'default',
      trend:    m && m.slowQueries > 8 ? 'up' : 'stable',
      trendPct: m?.slowQueries ?? 0,
      index:    2,
    },
    {
      label:    'Storage Used',
      value:    m ? `${m.storageUsedGb.toFixed(1)} GB` : '—',
      subvalue: m ? `of 500 GB · ${Math.round((m.storageUsedGb / 500) * 100)}%` : undefined,
      icon:     Icons.Storage,
      variant:  m && m.storageUsedGb > 400 ? 'danger' : m && m.storageUsedGb > 300 ? 'warning' : 'default',
      trend:    'up',
      trendPct: 1,
      index:    3,
    },
    {
      label:    'Uptime',
      value:    m ? formatUptime(m.uptimeSeconds) : '—',
      subvalue: m ? `engine: ${m.engine}` : undefined,
      icon:     Icons.Uptime,
      variant:  'success',
      trend:    'stable',
      trendPct: 0,
      index:    4,
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
      {cards.map(card => (
        <KpiCard key={card.label} {...card} />
      ))}
    </div>
  )
}
