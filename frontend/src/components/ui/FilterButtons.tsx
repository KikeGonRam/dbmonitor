const BASE =
  'px-2 py-1 rounded border text-[8px] tracking-widest uppercase font-bold transition-all duration-150'
const ACTIVE = {
  background: 'var(--accent-active)',
  borderColor: 'var(--accent)',
  color: 'var(--accent-bright)',
}
const IDLE = { background: 'transparent', borderColor: 'var(--border)', color: 'var(--text-faint)' }

interface Props<T extends string> {
  options: ReadonlyArray<{ key: T; label: string }>
  value: T
  onChange: (key: T) => void
}

/** Grupo de botones donde solo uno está activo. */
export default function FilterButtons<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <div className="flex gap-1">
      {options.map(({ key, label }) => (
        <button key={key} onClick={() => onChange(key)} className={BASE} style={value === key ? ACTIVE : IDLE}>
          {label}
        </button>
      ))}
    </div>
  )
}
