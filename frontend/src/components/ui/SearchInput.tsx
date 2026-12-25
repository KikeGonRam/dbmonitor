interface Props {
  value: string
  onChange: (value: string) => void
  placeholder: string
  label: string
}

export default function SearchInput({ value, onChange, placeholder, label }: Props) {
  return (
    <input
      type="search"
      placeholder={placeholder}
      value={value}
      onChange={e => onChange(e.target.value)}
      className="flex-1 min-w-[180px] max-w-xs px-3 py-1.5 rounded border text-[9px] tracking-wider outline-none transition-colors duration-150"
      style={{
        background: 'var(--bg-elevated)',
        borderColor: 'var(--border)',
        color: 'var(--text-primary)',
      }}
      onFocus={e => (e.currentTarget.style.borderColor = 'var(--border-focus)')}
      onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
      aria-label={label}
    />
  )
}
