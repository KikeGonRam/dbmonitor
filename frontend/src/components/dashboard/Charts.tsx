import { memo, useMemo } from 'react'
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { cn, formatTimestamp } from '@/utils/helpers'
import type { PerformanceDataPoint, DbConnection, DatabaseStorage } from '@shared/types'

const getTooltipStyle = () => ({
  contentStyle: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: '4px',
    fontSize: '10px',
    fontFamily: "'JetBrains Mono', monospace",
    color: 'var(--text-secondary)',
    padding: '8px 12px',
  },
  labelStyle: { color: 'var(--accent-bright)', marginBottom: 4, letterSpacing: '0.1em' },
  itemStyle: { color: 'var(--accent)', padding: '1px 0' },
})

const ChartCard = memo(function ChartCard({
  title,
  subtitle,
  children,
  className,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn('rounded border p-4', className)}
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-baseline gap-2 mb-4">
        <span
          className="text-[10px] tracking-[0.15em] uppercase font-bold"
          style={{ color: 'var(--accent-bright)' }}
        >
          {title}
        </span>
        {subtitle && (
          <span className="text-[8px] tracking-wider" style={{ color: 'var(--text-ghost)' }}>
            {subtitle}
          </span>
        )}
      </div>
      {children}
    </div>
  )
})

const ChartSkeleton = () => (
  <div className="h-48 rounded animate-pulse" style={{ background: 'var(--bg-elevated)' }} />
)

export const PerformanceChart = memo(function PerformanceChart({
  data,
  loading,
}: {
  data: PerformanceDataPoint[]
  loading: boolean
}) {
  const tooltipStyle = useMemo(() => getTooltipStyle(), [])
  if (loading) return <ChartCard title="CPU / Memory"><ChartSkeleton /></ChartCard>
  return (
    <ChartCard title="CPU / Memory" subtitle="last 60 samples">
      <ResponsiveContainer width="100%" height={192}>
        <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
          <defs>
            <linearGradient id="gradCpu" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.01} />
            </linearGradient>
            <linearGradient id="gradMem" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.4} />
          <XAxis
            dataKey="timestamp"
            tickFormatter={formatTimestamp}
            tick={{ fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: 'var(--border)' }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            unit="%"
            tick={{ fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip {...tooltipStyle} formatter={(v: number) => [`${v.toFixed(1)}%`]} />
          <Legend wrapperStyle={{ fontSize: 8, fontFamily: 'JetBrains Mono' }} />
          <Area
            type="monotone"
            dataKey="cpuPercent"
            name="CPU"
            stroke="#3b82f6"
            fill="url(#gradCpu)"
            strokeWidth={1.5}
            dot={false}
          />
          <Area
            type="monotone"
            dataKey="memoryPercent"
            name="Memory"
            stroke="#8b5cf6"
            fill="url(#gradMem)"
            strokeWidth={1.5}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  )
})

export const DiskIoChart = memo(function DiskIoChart({
  data,
  loading,
}: {
  data: PerformanceDataPoint[]
  loading: boolean
}) {
  const tooltipStyle = useMemo(() => getTooltipStyle(), [])
  if (loading) return <ChartCard title="Disk I/O"><ChartSkeleton /></ChartCard>
  return (
    <ChartCard title="Disk I/O" subtitle="MB/s">
      <ResponsiveContainer width="100%" height={192}>
        <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.4} />
          <XAxis
            dataKey="timestamp"
            tickFormatter={formatTimestamp}
            tick={{ fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: 'var(--border)' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip {...tooltipStyle} formatter={(v: number) => [`${v.toFixed(1)} MB/s`]} />
          <Legend wrapperStyle={{ fontSize: 8, fontFamily: 'JetBrains Mono' }} />
          <Line type="monotone" dataKey="diskReadMbps" name="Read" stroke="#10b981" strokeWidth={1.5} dot={false} />
          <Line type="monotone" dataKey="diskWriteMbps" name="Write" stroke="#f59e0b" strokeWidth={1.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
})

export const ConnectionsChart = memo(function ConnectionsChart({
  connections,
  loading,
}: {
  connections: DbConnection[]
  loading: boolean
}) {
  const tooltipStyle = useMemo(() => getTooltipStyle(), [])
  const data = useMemo(() => {
    const grouped = connections.reduce<Record<string, { active: number; idle: number }>>((acc, c) => {
      if (!acc[c.user]) acc[c.user] = { active: 0, idle: 0 }
      if (c.status === 'active') acc[c.user].active += 1
      else acc[c.user].idle += 1
      return acc
    }, {})
    return Object.entries(grouped).map(([user, v]) => ({
      name: user.length > 10 ? user.slice(0, 10) + '...' : user,
      active: v.active,
      idle: v.idle,
    }))
  }, [connections])

  if (loading) return <ChartCard title="Connections by User"><ChartSkeleton /></ChartCard>
  if (!data.length) {
    return (
      <ChartCard title="Connections by User">
        <div
          className="h-48 flex items-center justify-center text-[9px] tracking-wider"
          style={{ color: 'var(--text-ghost)' }}
        >
          No connections
        </div>
      </ChartCard>
    )
  }
  return (
    <ChartCard title="Connections by User" subtitle="active vs idle">
      <ResponsiveContainer width="100%" height={192}>
        <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.4} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: 'var(--border)' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip {...tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: 8, fontFamily: 'JetBrains Mono' }} />
          <Bar dataKey="active" name="Active" fill="#3b82f6" radius={[2, 2, 0, 0]} />
          <Bar dataKey="idle" name="Idle" fill="#1e3a5f" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
})

export const StorageChart = memo(function StorageChart({
  databases,
  loading,
}: {
  databases: DatabaseStorage[]
  loading: boolean
}) {
  const tooltipStyle = useMemo(() => getTooltipStyle(), [])
  const data = useMemo(
    () =>
      databases.map(d => ({
        name: d.name.length > 10 ? d.name.slice(0, 10) + '...' : d.name,
        sizeGb: parseFloat((d.sizeMb / 1024).toFixed(2)),
      })),
    [databases]
  )

  if (loading) return <ChartCard title="Storage by Database"><ChartSkeleton /></ChartCard>
  return (
    <ChartCard title="Storage by Database" subtitle="GB">
      <ResponsiveContainer width="100%" height={192}>
        <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.4} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: 'var(--border)' }}
            tickLine={false}
          />
          <YAxis
            unit=" GB"
            tick={{ fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip {...tooltipStyle} formatter={(v: number) => [`${v} GB`]} />
          <Legend wrapperStyle={{ fontSize: 8, fontFamily: 'JetBrains Mono' }} />
          <Bar dataKey="sizeGb" name="Size" fill="var(--accent)" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
})
