import { createContext, useContext, useState, ReactNode } from 'react'
import type { Alert } from '@shared/types'

interface AlertContextType {
  alerts:      Alert[]
  setAlerts:   (a: Alert[]) => void
  activeCount: number
}

const AlertContext = createContext<AlertContextType | null>(null)

export function AlertProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const activeCount = alerts.filter(a => a.status === 'active').length

  return (
    <AlertContext.Provider value={{ alerts, setAlerts, activeCount }}>
      {children}
    </AlertContext.Provider>
  )
}

export function useAlerts() {
  const ctx = useContext(AlertContext)
  if (!ctx) throw new Error('useAlerts must be inside AlertProvider')
  return ctx
}
