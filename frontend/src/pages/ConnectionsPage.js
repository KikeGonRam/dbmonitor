import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useCallback, useMemo, memo } from 'react';
import EmptyState from '@/components/ui/EmptyState';
import { WithErrorBoundary } from '@/components/ui/ErrorBoundary';
import { fetchConnections } from '@/utils/api';
// ── Status badge ──────────────────────────────────────────────────────────
const StatusBadge = memo(function StatusBadge({ status }) {
    const map = {
        active: { bg: 'var(--danger-bg)', color: 'var(--danger)' },
        sleeping: { bg: 'var(--bg-elevated)', color: 'var(--text-faint)' },
        waiting: { bg: 'var(--warning-bg)', color: 'var(--warning)' },
    };
    const s = map[status];
    return (_jsx("span", { className: "px-1.5 py-0.5 rounded text-[8px] tracking-widest uppercase font-bold", style: { background: s.bg, color: s.color }, children: status }));
});
// ── Duration formatter ────────────────────────────────────────────────────
function fmtTime(s) {
    if (s >= 3600)
        return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
    if (s >= 60)
        return `${Math.floor(s / 60)}m ${s % 60}s`;
    return `${s}s`;
}
// ── Connection row ────────────────────────────────────────────────────────
const ConnectionRow = memo(function ConnectionRow({ conn }) {
    const isLong = conn.timeSeconds > 300;
    return (_jsxs("tr", { className: "border-b transition-colors duration-100", style: { borderColor: 'var(--border)' }, onMouseEnter: e => e.currentTarget.style.background = 'var(--bg-hover)', onMouseLeave: e => e.currentTarget.style.background = '', children: [_jsx("td", { className: "px-3 py-2.5", children: _jsx("span", { className: "text-[9px] font-bold tracking-wide", style: { color: 'var(--text-primary)' }, children: conn.user }) }), _jsx("td", { className: "px-3 py-2.5 text-[9px]", style: { color: 'var(--text-muted)' }, children: conn.host }), _jsx("td", { className: "px-3 py-2.5 text-[9px]", style: { color: 'var(--text-muted)' }, children: conn.database || _jsx("span", { style: { color: 'var(--text-ghost)' }, children: "\u2014" }) }), _jsx("td", { className: "px-3 py-2.5 text-[9px]", style: { color: 'var(--text-muted)' }, children: conn.command }), _jsx("td", { className: "px-3 py-2.5", children: _jsx("span", { className: "text-[9px] font-bold tabular-nums", style: { color: isLong ? 'var(--warning)' : 'var(--text-muted)' }, children: fmtTime(conn.timeSeconds) }) }), _jsx("td", { className: "px-3 py-2.5", children: _jsx(StatusBadge, { status: conn.status }) })] }));
});
// ── Stat card ─────────────────────────────────────────────────────────────
function StatCard({ label, value, color }) {
    return (_jsxs("div", { className: "rounded border p-4", style: { background: 'var(--bg-surface)', borderColor: 'var(--border)' }, children: [_jsx("div", { className: "text-2xl font-bold tabular-nums leading-none mb-1", style: { color: color ?? 'var(--accent-bright)' }, children: value }), _jsx("div", { className: "text-[8px] tracking-[0.15em] uppercase", style: { color: 'var(--text-faint)' }, children: label })] }));
}
// ── Page ──────────────────────────────────────────────────────────────────
export default function ConnectionsPage() {
    const [conns, setConns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [statusF, setStatusF] = useState('all');
    const [search, setSearch] = useState('');
    const load = useCallback(async () => {
        setError(null);
        try {
            setConns(await fetchConnections());
        }
        catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to load connections');
        }
        finally {
            setLoading(false);
        }
    }, []);
    useEffect(() => {
        void load();
        const h = () => void load();
        window.addEventListener('dbm:refresh', h);
        return () => window.removeEventListener('dbm:refresh', h);
    }, [load]);
    const stats = useMemo(() => ({
        total: conns.length,
        active: conns.filter(c => c.status === 'active').length,
        sleeping: conns.filter(c => c.status === 'sleeping').length,
        waiting: conns.filter(c => c.status === 'waiting').length,
    }), [conns]);
    const filtered = useMemo(() => conns.filter(c => {
        const matchStatus = statusF === 'all' || c.status === statusF;
        const q = search.toLowerCase();
        const matchSearch = !q
            || c.user.toLowerCase().includes(q)
            || c.host.toLowerCase().includes(q)
            || c.database.toLowerCase().includes(q)
            || c.command.toLowerCase().includes(q);
        return matchStatus && matchSearch;
    }), [conns, statusF, search]);
    const BTN = 'px-2 py-1 rounded border text-[8px] tracking-widest uppercase font-bold transition-all duration-150';
    return (_jsx(WithErrorBoundary, { children: _jsxs("div", { className: "space-y-5", role: "main", "aria-label": "Connections", children: [_jsxs("div", { className: "flex items-baseline gap-3", children: [_jsx("h1", { className: "text-[11px] tracking-[0.2em] uppercase font-bold", style: { color: 'var(--accent-bright)' }, children: "Connections" }), _jsx("span", { className: "text-[8px] tracking-wider", style: { color: 'var(--text-ghost)' }, children: "live \u00B7 auto-refresh 3s" })] }), !loading && (_jsxs("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-3", children: [_jsx(StatCard, { label: "Total", value: stats.total, color: "var(--accent-bright)" }), _jsx(StatCard, { label: "Active", value: stats.active, color: "var(--danger)" }), _jsx(StatCard, { label: "Sleeping", value: stats.sleeping, color: "var(--text-muted)" }), _jsx(StatCard, { label: "Waiting", value: stats.waiting, color: "var(--warning)" })] })), _jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsx("input", { type: "search", placeholder: "Search user, host, db\u2026", value: search, onChange: e => setSearch(e.target.value), className: "flex-1 min-w-[180px] max-w-xs px-3 py-1.5 rounded border text-[9px]\r\n                       tracking-wider outline-none transition-colors duration-150", style: {
                                background: 'var(--bg-elevated)',
                                borderColor: 'var(--border)',
                                color: 'var(--text-primary)',
                            }, onFocus: e => e.target.style.borderColor = 'var(--border-focus)', onBlur: e => e.target.style.borderColor = 'var(--border)', "aria-label": "Search connections" }), _jsx("div", { className: "flex gap-1", children: ['all', 'active', 'sleeping', 'waiting'].map(s => (_jsx("button", { onClick: () => setStatusF(s), className: BTN, style: statusF === s
                                    ? { background: 'var(--accent-active)', borderColor: 'var(--accent)', color: 'var(--accent-bright)' }
                                    : { background: 'transparent', borderColor: 'var(--border)', color: 'var(--text-faint)' }, children: s }, s))) }), _jsxs("span", { className: "text-[8px] tracking-wider ml-auto", style: { color: 'var(--text-ghost)' }, children: [filtered.length, " / ", conns.length] })] }), error && (_jsx("div", { className: "rounded border px-4 py-3 text-[9px]", style: { borderColor: 'var(--danger-border)', background: 'var(--danger-bg)', color: 'var(--danger)' }, children: error })), loading ? (_jsx("div", { className: "space-y-2", children: Array.from({ length: 7 }).map((_, i) => (_jsx("div", { className: "h-10 rounded animate-pulse", style: { background: 'var(--bg-elevated)' } }, i))) })) : filtered.length === 0 ? (_jsx(EmptyState, { icon: "\u2298", title: "No connections", message: search || statusF !== 'all' ? 'No results match current filters.' : 'No active connections.', action: search || statusF !== 'all'
                        ? { label: 'Clear filters', onClick: () => { setSearch(''); setStatusF('all'); } }
                        : undefined })) : (_jsx("div", { className: "rounded border overflow-hidden", style: { borderColor: 'var(--border)' }, children: _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full", role: "table", "aria-label": "Active connections", children: [_jsx("thead", { children: _jsx("tr", { style: { background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }, children: ['User', 'Host', 'Database', 'Command', 'Time', 'Status'].map(h => (_jsx("th", { className: "px-3 py-2 text-left text-[8px] tracking-[0.15em] uppercase font-bold", style: { color: 'var(--text-faint)' }, children: h }, h))) }) }), _jsx("tbody", { children: filtered.map(c => _jsx(ConnectionRow, { conn: c }, c.id)) })] }) }) }))] }) }));
}
