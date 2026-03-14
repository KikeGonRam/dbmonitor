import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { useDbEngine } from '@/context/DbEngineContext';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useAlerts } from '@/context/AlertContext';
import { useDataRefresh } from '@/hooks/useDataRefresh';
import { cn } from '@/utils/helpers';
import ExportModal from '@/components/dashboard/ExportModal';
const RANGES = ['1h', '6h', '24h', '7d', '30d'];
const SunIcon = () => (_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "w-3.5 h-3.5", children: [_jsx("circle", { cx: "12", cy: "12", r: "5" }), _jsx("path", { d: "M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" })] }));
const MoonIcon = () => (_jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "w-3.5 h-3.5", children: _jsx("path", { d: "M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" }) }));
const RefreshIcon = ({ spinning }) => (_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: cn('w-3.5 h-3.5', spinning && 'animate-spin'), children: [_jsx("path", { d: "M23 4v6h-6M1 20v-6h6" }), _jsx("path", { d: "M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" })] }));
const ExportIcon = () => (_jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "w-3.5 h-3.5", children: _jsx("path", { d: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" }) }));
const LogoutIcon = () => (_jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "w-3.5 h-3.5", children: _jsx("path", { d: "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" }) }));
const MenuIcon = () => (_jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "w-4 h-4", children: _jsx("path", { d: "M3 12h18M3 6h18M3 18h18" }) }));
// ── Reusable icon button ───────────────────────────────────────────────────
function TopBtn({ onClick, title, children, danger = false }) {
    return (_jsx("button", { onClick: onClick, title: title, className: "p-1.5 rounded border border-transparent transition-colors duration-150", style: { color: 'var(--text-faint)' }, onMouseEnter: e => {
            const el = e.currentTarget;
            el.style.color = danger ? 'var(--danger)' : 'var(--accent-bright)';
            el.style.background = 'var(--bg-elevated)';
            el.style.borderColor = 'var(--border)';
        }, onMouseLeave: e => {
            const el = e.currentTarget;
            el.style.color = 'var(--text-faint)';
            el.style.background = '';
            el.style.borderColor = 'transparent';
        }, children: children }));
}
export default function Topbar({ onMenuClick, showMenuBtn, }) {
    const { engine, setEngine, range, setRange } = useDbEngine();
    const { user, logout } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const { activeCount } = useAlerts();
    const [showExport, setShowExport] = useState(false);
    const { isRefreshing, lastUpdated, refreshNow } = useDataRefresh({
        onRefresh: async () => {
            window.dispatchEvent(new CustomEvent('dbm:refresh'));
        },
    });
    return (_jsxs(_Fragment, { children: [_jsxs("header", { className: "flex items-center h-12 px-4 border-b gap-3 shrink-0", style: {
                    background: 'var(--topbar-bg)',
                    borderColor: 'var(--border)',
                    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                }, children: [showMenuBtn && (_jsx(TopBtn, { onClick: onMenuClick ?? (() => { }), title: "Toggle menu", children: _jsx(MenuIcon, {}) })), _jsx("div", { className: "flex items-center gap-0.5 rounded border p-0.5", style: { background: 'var(--bg-elevated)', borderColor: 'var(--border)' }, children: ['mysql', 'mongodb'].map(eng => (_jsx("button", { onClick: () => setEngine(eng), className: "px-3 py-1 rounded text-[9px] tracking-widest uppercase font-bold\n                         transition-all duration-200", style: engine === eng
                                ? { background: 'var(--accent-dim)', color: '#ffffff' }
                                : { color: 'var(--text-faint)' }, onMouseEnter: e => {
                                if (engine !== eng)
                                    e.currentTarget.style.color = 'var(--text-muted)';
                            }, onMouseLeave: e => {
                                if (engine !== eng)
                                    e.currentTarget.style.color = 'var(--text-faint)';
                            }, children: eng }, eng))) }), _jsx("div", { className: "w-px h-5", style: { background: 'var(--border)' } }), _jsx("div", { className: "flex items-center gap-0.5", children: RANGES.map(r => (_jsx("button", { onClick: () => setRange(r), className: "px-2 py-1 rounded text-[9px] tracking-widest uppercase font-bold\n                         transition-all duration-200", style: range === r
                                ? { color: 'var(--accent-bright)', background: 'var(--accent-active)' }
                                : { color: 'var(--text-faint)' }, onMouseEnter: e => {
                                if (range !== r)
                                    e.currentTarget.style.color = 'var(--text-muted)';
                            }, onMouseLeave: e => {
                                if (range !== r)
                                    e.currentTarget.style.color = 'var(--text-faint)';
                            }, children: r }, r))) }), _jsx("div", { className: "flex-1" }), lastUpdated && (_jsxs("span", { className: "text-[8px] tracking-wider hidden sm:block", style: { color: 'var(--text-ghost)' }, children: ["upd ", lastUpdated.toLocaleTimeString('es-MX', {
                                hour: '2-digit', minute: '2-digit', second: '2-digit'
                            })] })), _jsx(TopBtn, { onClick: () => void refreshNow(), title: "Refresh now", children: _jsx(RefreshIcon, { spinning: isRefreshing }) }), _jsx(TopBtn, { onClick: () => setShowExport(true), title: "Export data", children: _jsx(ExportIcon, {}) }), activeCount > 0 && (_jsxs("div", { className: "flex items-center gap-1 px-2 py-1 rounded border", style: {
                            background: 'var(--danger-bg)',
                            borderColor: 'var(--danger-border)',
                        }, children: [_jsx("span", { className: "w-1.5 h-1.5 rounded-full animate-pulse", style: { background: 'var(--danger)' } }), _jsxs("span", { className: "text-[9px] tracking-wider font-bold", style: { color: 'var(--danger)' }, children: [activeCount, " ALERT", activeCount > 1 ? 'S' : ''] })] })), _jsx(TopBtn, { onClick: toggleTheme, title: isDark ? 'Switch to light' : 'Switch to dark', children: isDark ? _jsx(SunIcon, {}) : _jsx(MoonIcon, {}) }), _jsx("div", { className: "w-px h-5", style: { background: 'var(--border)' } }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("div", { className: "text-right hidden sm:block", children: [_jsx("span", { className: "block text-[9px] tracking-wider uppercase", style: { color: 'var(--text-muted)' }, children: user?.username }), _jsx("span", { className: "block text-[8px] tracking-wider uppercase", style: { color: 'var(--text-ghost)' }, children: user?.role })] }), _jsx(TopBtn, { onClick: logout, title: "Logout", danger: true, children: _jsx(LogoutIcon, {}) })] })] }), showExport && _jsx(ExportModal, { onClose: () => setShowExport(false) })] }));
}
