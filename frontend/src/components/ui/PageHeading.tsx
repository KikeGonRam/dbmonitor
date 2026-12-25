export default function PageHeading({ title, note }: { title: string; note: string }) {
  return (
    <div className="flex items-baseline gap-3">
      <h1 className="text-[11px] tracking-[0.2em] uppercase font-bold" style={{ color: 'var(--accent-bright)' }}>
        {title}
      </h1>
      <span className="text-[8px] tracking-wider" style={{ color: 'var(--text-ghost)' }}>
        {note}
      </span>
    </div>
  )
}
