import Icon from '@/components/ui/Icon'
import type { SortDir } from '@/hooks/useSortedRows'
import { cn } from '@/utils/helpers'

interface Props<K extends PropertyKey> {
  label: string
  column: K
  active: PropertyKey
  dir: SortDir
  onSort: (column: K) => void
  activeClass: string
}

/** Cabecera de columna que ordena al pulsarla. */
export default function SortHeader<K extends PropertyKey>({ label, column, active, dir, onSort, activeClass }: Props<K>) {
  const isActive = active === column
  return (
    <button
      onClick={() => onSort(column)}
      className={cn(
        'flex items-center gap-1 text-[8px] tracking-[0.15em] uppercase font-bold transition-colors',
        isActive ? activeClass : 'text-[#3b5280] hover:text-[#475569]'
      )}
    >
      {label}
      {isActive && <Icon name={dir === 'desc' ? 'arrow-down' : 'arrow-up'} size={10} />}
    </button>
  )
}
