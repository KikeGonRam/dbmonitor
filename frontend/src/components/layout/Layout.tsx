import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { useIsMobile } from '@/hooks/useMediaQuery'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'

import DashboardOverview from '@/pages/DashboardOverview'
import SlowQueriesPage   from '@/pages/SlowQueriesPage'
import ConnectionsPage   from '@/pages/ConnectionsPage'
import StoragePage       from '@/pages/StoragePage'
import AlertsPage        from '@/pages/AlertsPage'
import MySQLPage         from '@/pages/MySQLPage'
import MongoPage         from '@/pages/MongoPage'

export default function Layout() {
  const isMobile = useIsMobile()
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    if (isMobile) setCollapsed(true)
  }, [isMobile])

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{
        background: 'var(--bg-base)',
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      }}
    >
      {isMobile && !collapsed && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm"
          onClick={() => setCollapsed(true)}
          aria-hidden="true"
        />
      )}

      {/* En móvil la barra plegada se oculta: la abre el botón de menú de la barra superior. */}
      <div className={isMobile ? (collapsed ? 'hidden' : 'fixed inset-y-0 left-0 z-30') : 'relative'}>
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed(c => !c)}
          onNavClick={() => {
            if (isMobile) setCollapsed(true)
          }}
        />
      </div>

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden" style={{ marginLeft: isMobile ? 0 : undefined }}>
        <Topbar onMenuClick={() => setCollapsed(c => !c)} showMenuBtn={isMobile} />
        <main
          className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-5"
          style={{ background: 'var(--bg-base)' }}
        >
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<DashboardOverview />} />
              <Route path="/queries" element={<SlowQueriesPage />} />
              <Route path="/connections" element={<ConnectionsPage />} />
              <Route path="/storage" element={<StoragePage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/mysql" element={<MySQLPage />} />
              <Route path="/mongodb" element={<MongoPage />} />
            </Routes>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}
