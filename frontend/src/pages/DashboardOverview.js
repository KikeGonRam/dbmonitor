import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useCallback } from 'react';
import KpiCards from '@/components/dashboard/KpiCards';
import { PerformanceChart, DiskIoChart, ConnectionsChart, StorageChart } from '@/components/dashboard/Charts';
import { WithErrorBoundary } from '@/components/ui/ErrorBoundary';
import { fetchKpi, fetchPerformance, fetchConnections, fetchStorage } from '@/utils/api';
export default function DashboardOverview() {
    const [kpi, setKpi] = useState(null);
    const [performance, setPerformance] = useState([]);
    const [connections, setConnections] = useState([]);
    const [storage, setStorage] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const load = useCallback(async () => {
        setError(null);
        try {
            const [k, p, c, s] = await Promise.all([
                fetchKpi(), fetchPerformance(), fetchConnections(), fetchStorage(),
            ]);
            setKpi(k);
            setPerformance(p);
            setConnections(c);
            setStorage(s);
        }
        catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to load data');
        }
        finally {
            setLoading(false);
        }
    }, []);
    useEffect(() => {
        void load();
        const handler = () => void load();
        window.addEventListener('dbm:refresh', handler);
        return () => window.removeEventListener('dbm:refresh', handler);
    }, [load]);
    return (_jsxs("div", { className: "space-y-5", role: "main", "aria-label": "Dashboard Overview", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-baseline gap-3", children: [_jsx("h1", { className: "text-[11px] tracking-[0.2em] uppercase font-bold", style: { color: 'var(--accent-bright)' }, children: "Overview" }), _jsx("span", { className: "text-[8px] tracking-wider", style: { color: 'var(--text-ghost)' }, children: "real-time \u00B7 auto-refresh 3s" })] }), error && (_jsx("button", { onClick: () => void load(), className: "text-[9px] tracking-widest uppercase px-2 py-1 rounded border transition-colors", style: { color: 'var(--danger)', borderColor: 'var(--danger-border)' }, children: "\u21BA Retry" }))] }), error && (_jsx("div", { className: "rounded border px-4 py-2 text-[9px] tracking-wider", style: { borderColor: 'var(--danger-border)', background: 'var(--danger-bg)', color: 'var(--danger)' }, children: error })), _jsx(WithErrorBoundary, { children: _jsx(KpiCards, { metrics: kpi, loading: loading }) }), _jsxs("div", { className: "grid grid-cols-1 xl:grid-cols-2 gap-4", children: [_jsx(WithErrorBoundary, { children: _jsx(PerformanceChart, { data: performance, loading: loading }) }), _jsx(WithErrorBoundary, { children: _jsx(DiskIoChart, { data: performance, loading: loading }) })] }), _jsxs("div", { className: "grid grid-cols-1 xl:grid-cols-2 gap-4", children: [_jsx(WithErrorBoundary, { children: _jsx(ConnectionsChart, { connections: connections, loading: loading }) }), _jsx(WithErrorBoundary, { children: _jsx(StorageChart, { databases: storage, loading: loading }) })] })] }));
}
