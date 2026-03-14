import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider }     from '@/context/AuthContext'
import { DbEngineProvider } from '@/context/DbEngineContext'
import { AlertProvider }    from '@/context/AlertContext'
import { ThemeProvider }    from '@/context/ThemeContext'
import { useAuth }          from '@/context/AuthContext'
import Layout               from '@/components/layout/Layout'
import LoginPage            from '@/pages/LoginPage'

// ── Guard de rutas ────────────────────────────────────────────────────────
function ProtectedApp() {
  const { isAuth } = useAuth()
  if (!isAuth) return <Navigate to="/login" replace />
  return <Layout />
}

export default function App() {
  return (
    <AuthProvider>
      <DbEngineProvider>
        <AlertProvider>
          <ThemeProvider>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/*"     element={<ProtectedApp />} />
            </Routes>
          </ThemeProvider>
        </AlertProvider>
      </DbEngineProvider>
    </AuthProvider>
  )
}
