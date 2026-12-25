import { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import type { User, LoginRequest, LoginResponse } from '@shared/types'
import { api } from '@/services/api'

interface AuthContextType {
  user:    User | null
  token:   string | null
  isAuth:  boolean
  isLoading: boolean
  login:   (req: LoginRequest) => Promise<void>
  logout:  () => void
  error:   string | null
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,      setUser]      = useState<User | null>(null)
  const [token,     setToken]     = useState<string | null>(
    () => localStorage.getItem('dbm_token')
  )
  const [isLoading, setIsLoading] = useState(false)
  const [error,     setError]     = useState<string | null>(null)

  const login = useCallback(async (req: LoginRequest) => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await api.post<{ success: boolean; data: LoginResponse }>('/auth/login', req)
      const { token: t, user: u } = res.data.data
      setToken(t)
      setUser(u)
      localStorage.setItem('dbm_token', t)
    } catch (err) {
      const detail = (err as { response?: { data?: { error?: string } } }).response?.data?.error
      setError(detail ?? 'Credenciales inválidas')
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('dbm_token')
  }, [])

  return (
    <AuthContext.Provider value={{
      user, token, isAuth: !!token,
      isLoading, login, logout, error,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
