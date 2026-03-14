import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useCallback, useMemo, memo } from 'react';
import EmptyState from '@/components/ui/EmptyState';
import { WithErrorBoundary } from '@/components/ui/ErrorBoundary';
import { fetchAlerts } from '@/utils/api';
import { formatTimestamp } from '@/utils/helpers';
const SEV_STYLES = {
    critical: { dot: 'var(--danger)', bg: 'var(--danger-bg)', text: 'var(--danger)' },
    warning: { dot: 'var(--warning)', bg: 'var(--warning-bg)', text: 'var(--warning)' },
    info: { dot: 'var(--accent)', bg: 'var(--accent-bg)', text: 'var(--accent-bright)' },
};
const AlertCard = memo(function AlertCard({ alert, onAck, onResolve, }) {
    const sev = SEV_STYLES[alert.severity] ?? SEV_STYLES.info;
    const isResolved = alert.status === 'resolved';
    return (_jsx("div", { className: "rounded border p-4 transition-all duration-150", style: {
            borderColor: sev.bg,
            background: isResolved ? 'var(--bg-surface)' : sev.bg,
            opacity: isResolved ? 0.6 : 1,
        }, children: _jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("div", { className: "flex items-start gap-2 min-w-0", children: [_jsx("span", { className: "w-2 h-2 rounded-full mt-1 shrink-0", style: { background: sev.dot }, "aria-hidden": "true" }), _jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[10px] font-bold tracking-wide truncate", style: { color: 'var(--text-primary)' }, children: alert.title }), _jsx("p", { className: "text-[9px] tracking-wide mt-0.5", style: { color: 'var(--text-muted)' }, children: alert.message }), _jsx("p", { className: "text-[8px] tracking-wider mt-1.5", style: { color: 'var(--text-ghost)' }, children: formatTimestamp(alert.createdAt) })] })] }), _jsxs("div", { className: "flex items-center gap-1.5 shrink-0", children: [_jsx("span", { className: "px-1.5 py-0.5 rounded text-[7px] tracking-widest uppercase font-bold", style: { background: sev.bg, color: sev.text }, children: alert.severity }), !isResolved && alert.status !== 'acknowledged' && (_jsx("button", { onClick: () => onAck(alert.id), className: "px-2 py-1 rounded text-[8px] tracking-widest uppercase font-bold border transition-colors", style: { borderColor: 'var(--border)', color: 'var(--text-faint)' }, onMouseEnter: e => {
                                ;
                                e.currentTarget.style.borderColor = 'var(--accent)';
                                e.currentTarget.style.color = 'var(--accent-bright)';
                            }, onMouseLeave: e => {
                                ;
                                e.currentTarget.style.borderColor = 'var(--border)';
                                e.currentTarget.style.color = 'var(--text-faint)';
                            }, "aria-label": `Acknowledge: ${alert.title}`, children: "Ack" })), !isResolved && (_jsx("button", { onClick: () => onResolve(alert.id), className: "px-2 py-1 rounded text-[8px] tracking-widest uppercase font-bold border transition-colors", style: { borderColor: 'var(--success-border)', color: 'var(--success)' }, "aria-label": `Resolve: ${alert.title}`, children: "Resolve" }))] })] }) }));
});
export default function AlertsPage() {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('all');
    const load = useCallback(async () => {
        setError(null);
        try {
            setAlerts(await fetchAlerts());
        }
        catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to load alerts');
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
    const handleAck = useCallback((id) => setAlerts(p => p.map(a => (a.id === id ? { ...a, status: 'acknowledged' } : a))), []);
    const handleResolve = useCallback((id) => setAlerts(p => p.map(a => (a.id === id ? { ...a, status: 'resolved' } : a))), []);
    const stats = useMemo(() => ({
        critical: alerts.filter(a => a.severity === 'critical' && a.status !== 'resolved').length,
        warning: alerts.filter(a => a.severity === 'warning' && a.status !== 'resolved').length,
        acknowledged: alerts.filter(a => a.status === 'acknowledged').length,
        resolved: alerts.filter(a => a.status === 'resolved').length,
    }), [alerts]);
    const filtered = useMemo(() => filter === 'all'
        ? alerts
        : ['critical', 'warning', 'info'].includes(filter)
            ? alerts.filter(a => a.severity === filter)
            : alerts.filter(a => a.status === filter), [alerts, filter]);
    const STAT_CARDS = [
        {
            key: 'critical',
            label: 'Critical',
            value: stats.critical,
            color: 'var(--danger)',
            bg: 'var(--danger-bg)',
        },
        {
            key: 'warning',
            label: 'Warning',
            value: stats.warning,
            color: 'var(--warning)',
            bg: 'var(--warning-bg)',
        },
        {
            key: 'acknowledged',
            label: "Ack'd",
            value: stats.acknowledged,
            color: 'var(--accent-bright)',
            bg: 'var(--accent-bg)',
        },
        {
            key: 'resolved',
            label: 'Resolved',
            value: stats.resolved,
            color: 'var(--success)',
            bg: 'var(--success-bg)',
        },
    ];
    return (_jsx(WithErrorBoundary, { children: _jsxs("div", { className: "space-y-5", role: "main", "aria-label": "Alerts", children: [_jsx("h1", { className: "text-[11px] tracking-[0.2em] uppercase font-bold", style: { color: 'var(--accent-bright)' }, children: "Alerts" }), !loading && (_jsx("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-3", children: STAT_CARDS.map(({ key, label, value, color, bg }) => (_jsxs("button", { onClick: () => setFilter(f => (f === key ? 'all' : key)), className: "rounded border p-3 text-left transition-all duration-150", style: { background: bg, borderColor: filter === key ? color : 'transparent' }, children: [_jsx("div", { className: "text-xl font-bold tabular-nums", style: { color }, children: value }), _jsx("div", { className: "text-[8px] tracking-[0.15em] uppercase mt-0.5", style: { color: 'var(--text-faint)' }, children: label })] }, key))) })), error && (_jsx("div", { className: "rounded border px-4 py-3 text-[9px]", style: { borderColor: 'var(--danger-border)', background: 'var(--danger-bg)', color: 'var(--danger)' }, children: error })), loading ? (_jsx("div", { className: "space-y-3", children: Array.from({ length: 4 }).map((_, i) => (_jsx("div", { className: "h-20 rounded animate-pulse", style: { background: 'var(--bg-elevated)' } }, i))) })) : filtered.length === 0 ? (_jsx(EmptyState, { icon: "\u2713", title: filter === 'all' ? 'No alerts' : `No ${filter} alerts`, message: filter === 'all' ? 'All systems operational.' : 'Try a different filter.', action: filter !== 'all' ? { label: 'Show all', onClick: () => setFilter('all') } : undefined })) : (_jsx("div", { className: "space-y-2", children: filtered.map((a, i) => (_jsx(AlertCard, { alert: a, onAck: handleAck, onResolve: handleResolve }, a.id ?? String(i)))) }))] }) }));
}
