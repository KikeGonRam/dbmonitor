export default function StatCard({ label, value, color }: { label: string; value: string | number; color?: string }) {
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
