export default function SummaryCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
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
