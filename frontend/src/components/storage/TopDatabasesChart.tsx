import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { DatabaseStorage } from '@shared/types'

const TICK = { fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }
const TOOLTIP_STYLE = {
  contentStyle: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: '4px',
    fontSize: '10px',
    fontFamily: "'JetBrains Mono', monospace",
    color: 'var(--text-secondary)',
    padding: '8px 12px',
  },
  labelStyle: { color: 'var(--accent-bright)', marginBottom: 4 },
  itemStyle: { color: 'var(--accent)', padding: '1px 0' },
}

/** Las diez bases que más espacio ocupan. */
export default function TopDatabasesChart({ databases }: { databases: DatabaseStorage[] }) {
  const data = useMemo(
    () =>
      [...databases]
        .sort((a, b) => b.sizeMb - a.sizeMb)
        .slice(0, 10)
        .map(d => ({
          name: d.name.length > 12 ? d.name.slice(0, 12) + '…' : d.name,
          sizeMb: parseFloat(d.sizeMb.toFixed(1)),
        })),
    [databases]
  )

  return (
    <div className="rounded border p-4" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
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
        <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.4} />
          <XAxis dataKey="name" tick={TICK} axisLine={{ stroke: 'var(--border)' }} tickLine={false} />
          <YAxis unit=" MB" tick={TICK} axisLine={false} tickLine={false} />
          <Tooltip {...TOOLTIP_STYLE} formatter={(v: number) => [`${v} MB`, 'Size']} />
          <Bar dataKey="sizeMb" name="Size" fill="var(--accent)" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
