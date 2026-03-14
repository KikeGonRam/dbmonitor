import { createContext, useContext, useState, ReactNode } from 'react'
import type { DbEngine, TimeRange } from '@shared/types'

interface DbEngineContextType {
  engine:    DbEngine
  setEngine: (e: DbEngine) => void
  range:     TimeRange
  setRange:  (r: TimeRange) => void
}

const DbEngineContext = createContext<DbEngineContextType | null>(null)

export function DbEngineProvider({ children }: { children: ReactNode }) {
  const [engine, setEngine] = useState<DbEngine>('mysql')
  const [range,  setRange]  = useState<TimeRange>('1h')

  return (
    <DbEngineContext.Provider value={{ engine, setEngine, range, setRange }}>
      {children}
    </DbEngineContext.Provider>
  )
}

export function useDbEngine() {
  const ctx = useContext(DbEngineContext)
  if (!ctx) throw new Error('useDbEngine must be inside DbEngineProvider')
  return ctx
}
