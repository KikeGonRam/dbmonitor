import { useState } from 'react'

/** Base elegida en la barra lateral; mientras no se elija ninguna, la primera. */
export function useSelectedDatabase<T extends { name: string }>(databases: T[] | undefined) {
  const [chosen, setChosen] = useState<string | null>(null)
  const selected = chosen ?? databases?.[0]?.name ?? null
  return { selected, select: setChosen, activeDb: databases?.find(db => db.name === selected) }
}
