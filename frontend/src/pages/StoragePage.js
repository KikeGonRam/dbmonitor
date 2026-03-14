import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import EmptyState from '@/components/ui/EmptyState';
import { WithErrorBoundary } from '@/components/ui/ErrorBoundary';
import { fetchStorage } from '@/utils/api';
import { formatBytes } from '@/utils/helpers';
// ── Progress bar ──────────────────────────────────────────────────────────
function StorageBar({ used, total }) {
    const pct = total > 0 ? Math.min((used / total) * 100, 100) : 0;
    const color = pct > 85 ? 'var(--danger)' : pct > 65 ? 'var(--warning)' : 'var(--success)';
    return (_jsxs("div", { className: "w-full", children: [_jsxs("div", { className: "flex items-center justify-between mb-1", children: [_jsxs("span", { className: "text-[8px] tabular-nums", style: { color }, children: [pct.toFixed(1), "%"] }), _jsxs("span", { className: "text-[8px] tabular-nums", style: { color: 'var(--text-ghost)' }, children: [formatBytes(used), " / ", formatBytes(total)] })] }), _jsx("div", { className: "h-1.5 rounded-full overflow-hidden", style: { background: 'var(--bg-elevated)' }, children: _jsx("div", { className: "h-full rounded-full transition-all duration-500", style: { width: `${pct}%`, background: color } }) })] }));
}
// ── DB row ────────────────────────────────────────────────────────────────
const DbRow = memo(function DbRow({ db }) {
    return (_jsxs("tr", { className: "border-b transition-colors duration-100", style: { borderColor: 'var(--border)' }, onMouseEnter: e => e.currentTarget.style.background = 'var(--bg-hover)', onMouseLeave: e => e.currentTarget.style.background = '', children: [_jsx("td", { className: "px-3 py-3", children: _jsx("span", { className: "text-[10px] font-bold tracking-wide", style: { color: 'var(--text-primary)' }, children: db.name }) }), _jsx("td", { className: "px-3 py-3", children: _jsx("span", { className: "text-[9px] tabular-nums", style: { color: 'var(--accent-bright)' }, children: formatBytes(db.sizeMb) }) }), _jsx("td", { className: "px-3 py-3 text-[9px]", style: { color: 'var(--text-muted)' }, children: db.tables != null
                    ? `${db.tables} tables`
                    : db.collections != null
                        ? `${db.collections} collections`
                        : '—' }), _jsx("td", { className: "px-3 py-3", children: _jsx("span", { className: "px-1.5 py-0.5 rounded text-[8px] tracking-widest uppercase font-bold", style: {
                        background: db.engine === 'mysql' ? 'var(--mysql-bg)' : 'var(--mongodb-bg)',
                        color: db.engine === 'mysql' ? 'var(--mysql)' : 'var(--mongodb)',
                    }, children: db.engine }) }), _jsx("td", { className: "px-3 py-3 min-w-[160px]", children: _jsx(StorageBar, { used: db.sizeMb, total: db.sizeMb * 1.5 }) })] }));
});
// ── Summary card ─────────────────────────────────────────────────────────
function SummaryCard({ label, value, sub }) {
    return (_jsxs("div", { className: "rounded border p-4", style: { background: 'var(--bg-surface)', borderColor: 'var(--border)' }, children: [_jsx("div", { className: "text-2xl font-bold leading-none mb-1", style: { color: 'var(--accent-bright)' }, children: value }), _jsx("div", { className: "text-[8px] tracking-[0.15em] uppercase", style: { color: 'var(--text-faint)' }, children: label }), sub && (_jsx("div", { className: "text-[8px] tracking-wider mt-1", style: { color: 'var(--text-ghost)' }, children: sub }))] }));
}
// ── Page ──────────────────────────────────────────────────────────────────
export default function StoragePage() {
    const [dbs, setDbs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('size');
    const load = useCallback(async () => {
        setError(null);
        try {
            setDbs(await fetchStorage());
        }
        catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to load storage');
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
    const totalMb = useMemo(() => dbs.reduce((acc, d) => acc + d.sizeMb, 0), [dbs]);
    const largest = useMemo(() => dbs.reduce((a, b) => a.sizeMb > b.sizeMb ? a : b, dbs[0]), [dbs]);
    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        return dbs
            .filter(d => !q || d.name.toLowerCase().includes(q))
            .sort((a, b) => sortBy === 'size' ? b.sizeMb - a.sizeMb : a.name.localeCompare(b.name));
    }, [dbs, search, sortBy]);
    const chartData = useMemo(() => [...dbs]
        .sort((a, b) => b.sizeMb - a.sizeMb)
        .slice(0, 10)
        .map(d => ({
        name: d.name.length > 12 ? d.name.slice(0, 12) + '…' : d.name,
        sizeMb: parseFloat(d.sizeMb.toFixed(1)),
        engine: d.engine,
    })), [dbs]);
    const tooltipStyle = {
        contentStyle: {
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: '4px',
            fontSize: '10px',
            fontFamily: "'JetBrains Mono', monospace",
            color: 'var(--text-secondary)',
            padding: '8px 12px',
        },
        labelStyle: { color: 'var(--accent-bright)', marginBottom: 4 },
        itemStyle: { color: 'var(--accent)', padding: '1px 0' },
    };
    const BTN = 'px-2 py-1 rounded border text-[8px] tracking-widest uppercase font-bold transition-all duration-150';
    return (_jsx(WithErrorBoundary, { children: _jsxs("div", { className: "space-y-5", role: "main", "aria-label": "Storage", children: [_jsxs("div", { className: "flex items-baseline gap-3", children: [_jsx("h1", { className: "text-[11px] tracking-[0.2em] uppercase font-bold", style: { color: 'var(--accent-bright)' }, children: "Storage" }), _jsx("span", { className: "text-[8px] tracking-wider", style: { color: 'var(--text-ghost)' }, children: "by database" })] }), !loading && dbs.length > 0 && (_jsxs("div", { className: "grid grid-cols-2 md:grid-cols-3 gap-3", children: [_jsx(SummaryCard, { label: "Total Used", value: formatBytes(totalMb) }), _jsx(SummaryCard, { label: "Databases", value: String(dbs.length) }), _jsx(SummaryCard, { label: "Largest DB", value: largest ? formatBytes(largest.sizeMb) : '—', sub: largest?.name })] })), !loading && chartData.length > 0 && (_jsxs("div", { className: "rounded border p-4", style: { background: 'var(--bg-surface)', borderColor: 'var(--border)' }, children: [_jsxs("div", { className: "flex items-baseline gap-2 mb-4", children: [_jsx("span", { className: "text-[10px] tracking-[0.15em] uppercase font-bold", style: { color: 'var(--accent-bright)' }, children: "Top Databases" }), _jsx("span", { className: "text-[8px] tracking-wider", style: { color: 'var(--text-ghost)' }, children: "by size \u00B7 MB" })] }), _jsx(ResponsiveContainer, { width: "100%", height: 180, children: _jsxs(BarChart, { data: chartData, margin: { top: 4, right: 4, bottom: 0, left: -20 }, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "var(--border)", strokeOpacity: 0.4 }), _jsx(XAxis, { dataKey: "name", tick: { fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }, axisLine: { stroke: 'var(--border)' }, tickLine: false }), _jsx(YAxis, { unit: " MB", tick: { fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }, axisLine: false, tickLine: false }), _jsx(Tooltip, { ...tooltipStyle, formatter: (v) => [`${v} MB`, 'Size'] }), _jsx(Bar, { dataKey: "sizeMb", name: "Size", fill: "var(--accent)", radius: [2, 2, 0, 0] })] }) })] })), _jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsx("input", { type: "search", placeholder: "Search database\u2026", value: search, onChange: e => setSearch(e.target.value), className: "flex-1 min-w-[180px] max-w-xs px-3 py-1.5 rounded border text-[9px]\r\n                       tracking-wider outline-none transition-colors duration-150", style: {
                                background: 'var(--bg-elevated)',
                                borderColor: 'var(--border)',
                                color: 'var(--text-primary)',
                            }, onFocus: e => e.target.style.borderColor = 'var(--border-focus)', onBlur: e => e.target.style.borderColor = 'var(--border)', "aria-label": "Search databases" }), _jsx("div", { className: "flex gap-1", children: ['size', 'name'].map(s => (_jsxs("button", { onClick: () => setSortBy(s), className: BTN, style: sortBy === s
                                    ? { background: 'var(--accent-active)', borderColor: 'var(--accent)', color: 'var(--accent-bright)' }
                                    : { background: 'transparent', borderColor: 'var(--border)', color: 'var(--text-faint)' }, children: ["Sort: ", s] }, s))) }), _jsxs("span", { className: "text-[8px] tracking-wider ml-auto", style: { color: 'var(--text-ghost)' }, children: [filtered.length, " databases"] })] }), error && (_jsx("div", { className: "rounded border px-4 py-3 text-[9px]", style: { borderColor: 'var(--danger-border)', background: 'var(--danger-bg)', color: 'var(--danger)' }, children: error })), loading ? (_jsx("div", { className: "space-y-2", children: Array.from({ length: 5 }).map((_, i) => (_jsx("div", { className: "h-12 rounded animate-pulse", style: { background: 'var(--bg-elevated)' } }, i))) })) : filtered.length === 0 ? (_jsx(EmptyState, { icon: "\u25EB", title: "No databases found", message: search ? 'No results match the search.' : 'No storage data available.', action: search ? { label: 'Clear search', onClick: () => setSearch('') } : undefined })) : (_jsx("div", { className: "rounded border overflow-hidden", style: { borderColor: 'var(--border)' }, children: _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full", role: "table", "aria-label": "Storage by database", children: [_jsx("thead", { children: _jsx("tr", { style: { background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }, children: ['Database', 'Size', 'Objects', 'Engine', 'Usage'].map(h => (_jsx("th", { className: "px-3 py-2 text-left text-[8px] tracking-[0.15em] uppercase font-bold", style: { color: 'var(--text-faint)' }, children: h }, h))) }) }), _jsx("tbody", { children: filtered.map(db => _jsx(DbRow, { db: db }, db.name)) })] }) }) }))] }) }));
}
