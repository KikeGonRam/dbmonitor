import { useEffect, useRef, useCallback, useState } from 'react'

const REFRESH_INTERVAL_MS = 3_000

interface UseDataRefreshOptions {
  onRefresh: () => Promise<void> | void
  interval?: number
  enabled?:  boolean
}

interface UseDataRefreshReturn {
  isRefreshing: boolean
  lastUpdated:  Date | null
  isPaused:     boolean
  pause:        () => void
  resume:       () => void
  refreshNow:   () => Promise<void>
}

export function useDataRefresh({
  onRefresh,
  interval = REFRESH_INTERVAL_MS,
  enabled  = true,
}: UseDataRefreshOptions): UseDataRefreshReturn {
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastUpdated,  setLastUpdated]  = useState<Date | null>(null)
  const [isPaused,     setIsPaused]     = useState(false)

  const onRefreshRef = useRef(onRefresh)
  useEffect(() => { onRefreshRef.current = onRefresh }, [onRefresh])

  const refreshNow = useCallback(async () => {
    if (isRefreshing) return
    setIsRefreshing(true)
    try {
      await onRefreshRef.current()
      setLastUpdated(new Date())
    } finally {
      setIsRefreshing(false)
    }
  }, [isRefreshing])

  useEffect(() => {
    if (!enabled || isPaused) return
    const id = setInterval(() => { void refreshNow() }, interval)
    return () => clearInterval(id)
  }, [enabled, isPaused, interval, refreshNow])

  return {
    isRefreshing,
    lastUpdated,
    isPaused,
    pause:  () => setIsPaused(true),
    resume: () => setIsPaused(false),
    refreshNow,
  }
}
