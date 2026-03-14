import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useCallback, useMemo, memo } from 'react';
import EmptyState from '@/components/ui/EmptyState';
import { WithErrorBoundary } from '@/components/ui/ErrorBoundary';
import { fetchSlowQueries } from '@/utils/api';
import { formatMs, formatTimestamp } from '@/utils/helpers';
const StatusBadge = memo(function StatusBadge({ status }) {
    const map = {
        active: { bg: 'var(--danger-bg)', color: 'var(--danger)' },
        completed: { bg: 'var(--success-bg)', color: 'var(--success)' },
        killed: { bg: 'var(--warning-bg)', color: 'var(--warning)' },
    };
    const s = map[status.toLowerCase()] ?? { bg: 'var(--bg-elevated)', color: 'var(--text-faint)' };
    return (_jsx("span", { className: "px-1.5 py-0.5 rounded text-[8px] tracking-widest uppercase font-bold", style: { background: s.bg, color: s.color }, children: status }));
});
const DurationBadge = memo(function DurationBadge({ ms }) {
    const color = ms > 5000 ? 'var(--danger)' : ms > 2000 ? 'var(--warning)' : 'var(--success)';
    const bg = ms > 5000 ? 'var(--danger-bg)' : ms > 2000 ? 'var(--warning-bg)' : 'var(--success-bg)';
    return (_jsx("span", { className: "px-1.5 py-0.5 rounded text-[8px] font-bold tabular-nums", style: { background: bg, color }, children: formatMs(ms) }));
});
const QueryRow = memo(function QueryRow({ query }) {
    const [expanded, setExpanded] = useState(false);
    return (_jsxs(_Fragment, { children: [_jsxs("tr", { className: "border-b cursor-pointer transition-colors duration-100", style: { borderColor: 'var(--border)' }, onClick: () => setExpanded(e => !e), onMouseEnter: e => (e.currentTarget.style.background = 'var(--bg-hover)'), onMouseLeave: e => (e.currentTarget.style.background = ''), "aria-expanded": expanded, children: [_jsx("td", { className: "px-3 py-2.5 text-[9px]", style: { color: 'var(--text-muted)' }, children: formatTimestamp(query.executedAt) }), _jsx("td", { className: "px-3 py-2.5 max-w-[240px]", children: _jsxs("code", { className: "text-[9px] truncate block", style: { color: 'var(--text-primary)' }, children: [query.query.slice(0, 80), query.query.length > 80 ? '…' : ''] }) }), _jsx("td", { className: "px-3 py-2.5 text-[9px]", style: { color: 'var(--text-muted)' }, children: query.user }), _jsx("td", { className: "px-3 py-2.5 text-[9px]", style: { color: 'var(--text-muted)' }, children: query.database }), _jsx("td", { className: "px-3 py-2.5", children: _jsx(DurationBadge, { ms: query.durationMs }) }), _jsx("td", { className: "px-3 py-2.5", children: _jsx(StatusBadge, { status: query.status }) }), _jsx("td", { className: "px-3 py-2.5 text-[10px] text-center", style: { color: 'var(--text-ghost)' }, children: expanded ? '▲' : '▼' })] }), expanded && (_jsx("tr", { style: { background: 'var(--bg-elevated)' }, children: _jsx("td", { colSpan: 7, className: "px-4 py-3", children: _jsxs("div", { className: "rounded border p-3", style: { borderColor: 'var(--border)' }, children: [_jsx("p", { className: "text-[8px] tracking-widest uppercase mb-1.5", style: { color: 'var(--text-ghost)' }, children: "Full Query" }), _jsx("code", { className: "text-[9px] leading-relaxed whitespace-pre-wrap break-all block", style: { color: 'var(--text-secondary)' }, children: query.query })] }) }) }))] }));
});
export default function SlowQueriesPage() {
    const [queries, setQueries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [statusF, setStatusF] = useState('all');
    const [durationF, setDurationF] = useState('all');
    const load = useCallback(async () => {
        setError(null);
        try {
            setQueries(await fetchSlowQueries());
        }
        catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to load');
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
    const filtered = useMemo(() => queries.filter(q => {
        const ms = search.toLowerCase();
        const matchSearch = !ms || q.query.toLowerCase().includes(ms) || q.user.toLowerCase().includes(ms);
        const matchStatus = statusF === 'all' || q.status.toLowerCase() === statusF;
        const matchDuration = durationF === 'all' ||
            (durationF === 'gt5000' && q.durationMs > 5000) ||
            (durationF === 'gt2000' && q.durationMs > 2000) ||
            (durationF === 'lt2000' && q.durationMs <= 2000);
        return matchSearch && matchStatus && matchDuration;
    }), [queries, search, statusF, durationF]);
    const BTN = 'px-2 py-1 rounded border text-[8px] tracking-widest uppercase font-bold transition-all duration-150';
    return (_jsx(WithErrorBoundary, { children: _jsxs("div", { className: "space-y-4", role: "main", "aria-label": "Slow Queries", children: [_jsxs("div", { className: "flex items-baseline gap-3", children: [_jsx("h1", { className: "text-[11px] tracking-[0.2em] uppercase font-bold", style: { color: 'var(--accent-bright)' }, children: "Slow Queries" }), _jsx("span", { className: "text-[8px] tracking-wider", style: { color: 'var(--text-ghost)' }, children: "threshold: 1500ms" })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsx("input", { type: "search", placeholder: "Search query or user\u2026", value: search, onChange: e => setSearch(e.target.value), className: "flex-1 min-w-[180px] max-w-xs px-3 py-1.5 rounded border text-[9px] tracking-wider outline-none", style: {
                                background: 'var(--bg-elevated)',
                                borderColor: 'var(--border)',
                                color: 'var(--text-primary)',
                            }, onFocus: e => (e.target.style.borderColor = 'var(--border-focus)'), onBlur: e => (e.target.style.borderColor = 'var(--border)'), "aria-label": "Search queries" }), _jsx("div", { className: "flex gap-1", children: ['all', 'active', 'completed', 'killed'].map(s => (_jsx("button", { onClick: () => setStatusF(s), className: BTN, style: statusF === s
                                    ? {
                                        background: 'var(--accent-active)',
                                        borderColor: 'var(--accent)',
                                        color: 'var(--accent-bright)',
                                    }
                                    : {
                                        background: 'transparent',
                                        borderColor: 'var(--border)',
                                        color: 'var(--text-faint)',
                                    }, children: s }, s))) }), _jsx("div", { className: "flex gap-1", children: [
                                { key: 'all', label: 'All' },
                                { key: 'gt5000', label: '>5s' },
                                { key: 'gt2000', label: '>2s' },
                                { key: 'lt2000', label: '<2s' },
                            ].map(({ key, label }) => (_jsx("button", { onClick: () => setDurationF(key), className: BTN, style: durationF === key
                                    ? {
                                        background: 'var(--accent-active)',
                                        borderColor: 'var(--accent)',
                                        color: 'var(--accent-bright)',
                                    }
                                    : {
                                        background: 'transparent',
                                        borderColor: 'var(--border)',
                                        color: 'var(--text-faint)',
                                    }, children: label }, key))) }), _jsxs("span", { className: "text-[8px] tracking-wider ml-auto", style: { color: 'var(--text-ghost)' }, children: [filtered.length, " / ", queries.length, " queries"] })] }), loading ? (_jsx("div", { className: "space-y-2", children: Array.from({ length: 6 }).map((_, i) => (_jsx("div", { className: "h-10 rounded animate-pulse", style: { background: 'var(--bg-elevated)' } }, i))) })) : error ? (_jsx("div", { className: "rounded border px-4 py-3 text-[9px]", style: { borderColor: 'var(--danger-border)', background: 'var(--danger-bg)', color: 'var(--danger)' }, children: error })) : filtered.length === 0 ? (_jsx(EmptyState, { icon: "\u25CE", title: "No slow queries", message: search || statusF !== 'all' || durationF !== 'all'
                        ? 'No results match the current filters.'
                        : 'All queries running within threshold.', action: search || statusF !== 'all' || durationF !== 'all'
                        ? {
                            label: 'Clear filters',
                            onClick: () => {
                                setSearch('');
                                setStatusF('all');
                                setDurationF('all');
                            },
                        }
                        : undefined })) : (_jsx("div", { className: "rounded border overflow-hidden", style: { borderColor: 'var(--border)' }, children: _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full", role: "table", "aria-label": "Slow queries list", children: [_jsx("thead", { children: _jsx("tr", { style: { background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }, children: ['Timestamp', 'Query', 'User', 'Database', 'Duration', 'Status', ''].map(h => (_jsx("th", { className: "px-3 py-2 text-left text-[8px] tracking-[0.15em] uppercase font-bold", style: { color: 'var(--text-faint)' }, children: h }, h))) }) }), _jsx("tbody", { children: filtered.map((q, i) => _jsx(QueryRow, { query: q }, q.id ?? String(i))) })] }) }) }))] }) }));
}
