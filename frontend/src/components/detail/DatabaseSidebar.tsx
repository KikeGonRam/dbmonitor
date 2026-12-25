import { cn, formatMb } from '@/utils/helpers'

interface Props {
  items: Array<{ name: string; count: string; sizeMb: number }>
  selected: string | null
  onSelect: (name: string) => void
  activeClass: string
}

/** Lista de bases del servidor; la elegida se muestra al lado. */
export default function DatabaseSidebar({ items, selected, onSelect, activeClass }: Props) {
  return (
    <div className="w-44 shrink-0 space-y-0.5">
      <div className="text-[8px] tracking-[0.2em] text-[#2d4060] uppercase px-2 mb-2">Databases</div>
      {items.map(({ name, count, sizeMb }) => (
        <button
          key={name}
          onClick={() => onSelect(name)}
          className={cn(
            'w-full text-left px-3 py-2.5 rounded border transition-all duration-150',
            name === selected ? activeClass : 'border-transparent hover:border-[#1e2940] hover:bg-[#0d1424]'
          )}
        >
          <div className="text-[10px] tracking-wider text-[#64748b] truncate font-mono">{name}</div>
          <div className="flex justify-between mt-0.5">
            <span className="text-[8px] text-[#2d4060]">{count}</span>
            <span className="text-[8px] text-[#3b5280]">{formatMb(sizeMb)}</span>
          </div>
        </button>
      ))}
    </div>
  )
}
