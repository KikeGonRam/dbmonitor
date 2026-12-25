import { useMemo, useState } from 'react'

export type SortDir = 'asc' | 'desc'

function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b)
  return String(a).localeCompare(String(b))
}

/** Ordena filas por columna; pulsar la misma columna invierte el sentido. */
export function useSortedRows<T, K extends keyof T>(rows: T[], initialKey: K) {
  const [sortKey, setSortKey] = useState<K>(initialKey)
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  const sorted = useMemo(
    () =>
      [...rows].sort((a, b) =>
        sortDir === 'desc' ? compare(b[sortKey], a[sortKey]) : compare(a[sortKey], b[sortKey])
      ),
    [rows, sortKey, sortDir]
  )

  const toggleSort = (key: K) => {
    if (key === sortKey) setSortDir(d => (d === 'desc' ? 'asc' : 'desc'))
    else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  return { sorted, sortKey, sortDir, toggleSort }
}
