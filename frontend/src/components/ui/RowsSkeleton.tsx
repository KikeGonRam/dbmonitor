interface Props {
  rows: number
  /** Clase de altura de Tailwind, p. ej. `h-10`. */
  height: string
  gap?: string
}

export default function RowsSkeleton({ rows, height, gap = 'space-y-2' }: Props) {
  return (
    <div className={gap}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={`${height} rounded animate-pulse`} style={{ background: 'var(--bg-elevated)' }} />
      ))}
    </div>
  )
}
