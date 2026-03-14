import { Navigate } from 'react-router-dom'
import { useAuth }  from '@/context/AuthContext'
import type { ReactNode } from 'react'

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuth, isLoading } = useAuth()

  // Mientras carga el token desde localStorage no redirigir
  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: 'var(--bg-base)', fontFamily: "'JetBrains Mono', monospace" }}
      >
        <div className="text-center space-y-2">
          <div
            className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin mx-auto"
            style={{ borderColor: 'var(--accent)' }}
          />
          <p className="text-[8px] tracking-[0.2em] uppercase"
            style={{ color: 'var(--text-ghost)' }}>
            Loading…
          </p>
        </div>
      </div>
    )
  }

  return isAuth ? <>{children}</> : <Navigate to="/login" replace />
}
