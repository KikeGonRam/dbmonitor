import { useCallback, useEffect, useState } from 'react'

/** Evento que emite la barra superior en cada refresco, manual o automático. */
const REFRESH_EVENT = 'dbm:refresh'

/**
 * Carga datos al montar y de nuevo con cada refresco.
 *
 * Si un refresco falla se conservan los últimos datos y se informa en `error`.
 * `fetcher` debe ser una función estable (definida fuera del componente).
 */
export function useRemoteData<T>(fetcher: () => Promise<T>, initial: T, fallbackError: string) {
  const [data, setData] = useState<T>(initial)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setError(null)
    try {
      setData(await fetcher())
    } catch (e) {
      console.error(`${fallbackError}:`, e)
      setError(e instanceof Error ? e.message : fallbackError)
    } finally {
      setLoading(false)
    }
  }, [fetcher, fallbackError])

  useEffect(() => {
    const refresh = () => void reload()
    refresh()
    window.addEventListener(REFRESH_EVENT, refresh)
    return () => window.removeEventListener(REFRESH_EVENT, refresh)
  }, [reload])

  return { data, setData, loading, error, reload }
}
