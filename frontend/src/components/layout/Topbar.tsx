import { useState } from 'react'
import { useDbEngine }    from '@/context/DbEngineContext'
import { useAuth }        from '@/context/AuthContext'
import { useTheme }       from '@/context/ThemeContext'
import { useAlerts }      from '@/context/AlertContext'
import { useDataRefresh } from '@/hooks/useDataRefresh'
import { cn }             from '@/utils/helpers'
import ExportModal        from '@/components/dashboard/ExportModal'
import type { TimeRange } from '@shared/types'

const RANGES: TimeRange[] = ['1h', '6h', '24h', '7d', '30d']

const SunIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-3.5 h-3.5">
    <circle cx="12" cy="12" r="5"/>
    <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
  </svg>
)
const MoonIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-3.5 h-3.5">
    <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
  </svg>
)
const RefreshIcon = ({ spinning }: { spinning: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
    className={cn('w-3.5 h-3.5', spinning && 'animate-spin')}>
    <path d="M23 4v6h-6M1 20v-6h6"/>
    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
  </svg>
)
const ExportIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-3.5 h-3.5">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
  </svg>
)
const LogoutIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-3.5 h-3.5">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
  </svg>
)
const MenuIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4">
    <path d="M3 12h18M3 6h18M3 18h18"/>
  </svg>
)

// ── Reusable icon button ───────────────────────────────────────────────────
function TopBtn({
  onClick, title, children, danger = false
}: { onClick: () => void; title: string; children: React.ReactNode; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="p-1.5 rounded border border-transparent transition-colors duration-150"
      style={{ color: 'var(--text-faint)' }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement
        el.style.color      = danger ? 'var(--danger)' : 'var(--accent-bright)'
        el.style.background = 'var(--bg-elevated)'
        el.style.borderColor = 'var(--border)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement
        el.style.color       = 'var(--text-faint)'
        el.style.background  = ''
        el.style.borderColor = 'transparent'
      }}
    >
      {children}
    </button>
  )
}

export default function Topbar({
  onMenuClick,
  showMenuBtn,
}: {
  onMenuClick?: () => void
  showMenuBtn?: boolean
}) {
  const { engine, setEngine, range, setRange } = useDbEngine()
  const { user, logout }        = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const { activeCount }         = useAlerts()
  const [showExport, setShowExport] = useState(false)

  const { isRefreshing, lastUpdated, refreshNow } = useDataRefresh({
    onRefresh: async () => {
      window.dispatchEvent(new CustomEvent('dbm:refresh'))
    },
  })

  return (
    <>
      <header
        className="flex items-center h-12 px-4 border-b gap-3 shrink-0"
        style={{
          background:  'var(--topbar-bg)',
          borderColor: 'var(--border)',
          fontFamily:  "'JetBrains Mono', 'Fira Code', monospace",
        }}
      >
        {showMenuBtn && (
          <TopBtn onClick={onMenuClick ?? (() => {})} title="Toggle menu">
            <MenuIcon />
          </TopBtn>
        )}

        {/* ── Engine pills ── */}
        <div className="flex items-center gap-0.5 rounded border p-0.5"
          style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border)' }}>
          {(['mysql', 'mongodb'] as const).map(eng => (
            <button
              key={eng}
              onClick={() => setEngine(eng)}
              className="px-3 py-1 rounded text-[9px] tracking-widest uppercase font-bold
                         transition-all duration-200"
              style={engine === eng
                ? { background: 'var(--accent-dim)', color: '#ffffff' }
                : { color: 'var(--text-faint)' }
              }
              onMouseEnter={e => {
                if (engine !== eng)
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'
              }}
              onMouseLeave={e => {
                if (engine !== eng)
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-faint)'
              }}
            >
              {eng}
            </button>
          ))}
        </div>

        {/* ── Separator ── */}
        <div className="w-px h-5" style={{ background: 'var(--border)' }} />

        {/* ── Time range ── */}
        <div className="flex items-center gap-0.5">
          {RANGES.map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className="px-2 py-1 rounded text-[9px] tracking-widest uppercase font-bold
                         transition-all duration-200"
              style={range === r
                ? { color: 'var(--accent-bright)', background: 'var(--accent-active)' }
                : { color: 'var(--text-faint)' }
              }
              onMouseEnter={e => {
                if (range !== r)
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'
              }}
              onMouseLeave={e => {
                if (range !== r)
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-faint)'
              }}
            >
              {r}
            </button>
          ))}
        </div>

        {/* ── Spacer ── */}
        <div className="flex-1" />

        {/* ── Last updated ── */}
        {lastUpdated && (
          <span className="text-[8px] tracking-wider hidden sm:block"
            style={{ color: 'var(--text-ghost)' }}>
            upd {lastUpdated.toLocaleTimeString('es-MX', {
              hour: '2-digit', minute: '2-digit', second: '2-digit'
            })}
          </span>
        )}

        {/* ── Refresh ── */}
        <TopBtn onClick={() => void refreshNow()} title="Refresh now">
          <RefreshIcon spinning={isRefreshing} />
        </TopBtn>

        {/* ── Export ── */}
        <TopBtn onClick={() => setShowExport(true)} title="Export data">
          <ExportIcon />
        </TopBtn>

        {/* ── Alert badge ── */}
        {activeCount > 0 && (
          <div className="flex items-center gap-1 px-2 py-1 rounded border"
            style={{
              background:  'var(--danger-bg)',
              borderColor: 'var(--danger-border)',
            }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ background: 'var(--danger)' }} />
            <span className="text-[9px] tracking-wider font-bold"
              style={{ color: 'var(--danger)' }}>
              {activeCount} ALERT{activeCount > 1 ? 'S' : ''}
            </span>
          </div>
        )}

        {/* ── Theme toggle ── */}
        <TopBtn onClick={toggleTheme} title={isDark ? 'Switch to light' : 'Switch to dark'}>
          {isDark ? <SunIcon /> : <MoonIcon />}
        </TopBtn>

        {/* ── Separator ── */}
        <div className="w-px h-5" style={{ background: 'var(--border)' }} />

        {/* ── User + logout ── */}
        <div className="flex items-center gap-2">
          <div className="text-right hidden sm:block">
            <span className="block text-[9px] tracking-wider uppercase"
              style={{ color: 'var(--text-muted)' }}>
              {user?.username}
            </span>
            <span className="block text-[8px] tracking-wider uppercase"
              style={{ color: 'var(--text-ghost)' }}>
              {user?.role}
            </span>
          </div>
          <TopBtn onClick={logout} title="Logout" danger>
            <LogoutIcon />
          </TopBtn>
        </div>
      </header>

      {showExport && <ExportModal onClose={() => setShowExport(false)} />}
    </>
  )
}
