import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { memo, useMemo } from 'react';
import { AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, } from 'recharts';
import { cn, formatTimestamp } from '@/utils/helpers';
const getTooltipStyle = () => ({
    contentStyle: {
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: '4px',
        fontSize: '10px',
        fontFamily: "'JetBrains Mono', monospace",
        color: 'var(--text-secondary)',
        padding: '8px 12px',
    },
    labelStyle: { color: 'var(--accent-bright)', marginBottom: 4, letterSpacing: '0.1em' },
    itemStyle: { color: 'var(--accent)', padding: '1px 0' },
});
const ChartCard = memo(function ChartCard({ title, subtitle, children, className, }) {
    return (_jsxs("div", { className: cn('rounded border p-4', className), style: { background: 'var(--bg-surface)', borderColor: 'var(--border)' }, children: [_jsxs("div", { className: "flex items-baseline gap-2 mb-4", children: [_jsx("span", { className: "text-[10px] tracking-[0.15em] uppercase font-bold", style: { color: 'var(--accent-bright)' }, children: title }), subtitle && (_jsx("span", { className: "text-[8px] tracking-wider", style: { color: 'var(--text-ghost)' }, children: subtitle }))] }), children] }));
});
const ChartSkeleton = () => (_jsx("div", { className: "h-48 rounded animate-pulse", style: { background: 'var(--bg-elevated)' } }));
export const PerformanceChart = memo(function PerformanceChart({ data, loading, }) {
    const tooltipStyle = useMemo(() => getTooltipStyle(), []);
    if (loading)
        return _jsx(ChartCard, { title: "CPU / Memory", children: _jsx(ChartSkeleton, {}) });
    return (_jsx(ChartCard, { title: "CPU / Memory", subtitle: "last 60 samples", children: _jsx(ResponsiveContainer, { width: "100%", height: 192, children: _jsxs(AreaChart, { data: data, margin: { top: 4, right: 4, bottom: 0, left: -20 }, children: [_jsxs("defs", { children: [_jsxs("linearGradient", { id: "gradCpu", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "5%", stopColor: "#3b82f6", stopOpacity: 0.3 }), _jsx("stop", { offset: "95%", stopColor: "#3b82f6", stopOpacity: 0.01 })] }), _jsxs("linearGradient", { id: "gradMem", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "5%", stopColor: "#8b5cf6", stopOpacity: 0.3 }), _jsx("stop", { offset: "95%", stopColor: "#8b5cf6", stopOpacity: 0.01 })] })] }), _jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "var(--border)", strokeOpacity: 0.4 }), _jsx(XAxis, { dataKey: "timestamp", tickFormatter: formatTimestamp, tick: { fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }, axisLine: { stroke: 'var(--border)' }, tickLine: false }), _jsx(YAxis, { domain: [0, 100], unit: "%", tick: { fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }, axisLine: false, tickLine: false }), _jsx(Tooltip, { ...tooltipStyle, formatter: (v) => [`${v.toFixed(1)}%`] }), _jsx(Legend, { wrapperStyle: { fontSize: 8, fontFamily: 'JetBrains Mono' } }), _jsx(Area, { type: "monotone", dataKey: "cpuPercent", name: "CPU", stroke: "#3b82f6", fill: "url(#gradCpu)", strokeWidth: 1.5, dot: false }), _jsx(Area, { type: "monotone", dataKey: "memoryPercent", name: "Memory", stroke: "#8b5cf6", fill: "url(#gradMem)", strokeWidth: 1.5, dot: false })] }) }) }));
});
export const DiskIoChart = memo(function DiskIoChart({ data, loading, }) {
    const tooltipStyle = useMemo(() => getTooltipStyle(), []);
    if (loading)
        return _jsx(ChartCard, { title: "Disk I/O", children: _jsx(ChartSkeleton, {}) });
    return (_jsx(ChartCard, { title: "Disk I/O", subtitle: "MB/s", children: _jsx(ResponsiveContainer, { width: "100%", height: 192, children: _jsxs(LineChart, { data: data, margin: { top: 4, right: 4, bottom: 0, left: -20 }, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "var(--border)", strokeOpacity: 0.4 }), _jsx(XAxis, { dataKey: "timestamp", tickFormatter: formatTimestamp, tick: { fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }, axisLine: { stroke: 'var(--border)' }, tickLine: false }), _jsx(YAxis, { tick: { fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }, axisLine: false, tickLine: false }), _jsx(Tooltip, { ...tooltipStyle, formatter: (v) => [`${v.toFixed(1)} MB/s`] }), _jsx(Legend, { wrapperStyle: { fontSize: 8, fontFamily: 'JetBrains Mono' } }), _jsx(Line, { type: "monotone", dataKey: "diskReadMbps", name: "Read", stroke: "#10b981", strokeWidth: 1.5, dot: false }), _jsx(Line, { type: "monotone", dataKey: "diskWriteMbps", name: "Write", stroke: "#f59e0b", strokeWidth: 1.5, dot: false })] }) }) }));
});
export const ConnectionsChart = memo(function ConnectionsChart({ connections, loading, }) {
    const tooltipStyle = useMemo(() => getTooltipStyle(), []);
    const data = useMemo(() => {
        const grouped = connections.reduce((acc, c) => {
            if (!acc[c.user])
                acc[c.user] = { active: 0, idle: 0 };
            if (c.status === 'active')
                acc[c.user].active += 1;
            else
                acc[c.user].idle += 1;
            return acc;
        }, {});
        return Object.entries(grouped).map(([user, v]) => ({
            name: user.length > 10 ? user.slice(0, 10) + '...' : user,
            active: v.active,
            idle: v.idle,
        }));
    }, [connections]);
    if (loading)
        return _jsx(ChartCard, { title: "Connections by User", children: _jsx(ChartSkeleton, {}) });
    if (!data.length) {
        return (_jsx(ChartCard, { title: "Connections by User", children: _jsx("div", { className: "h-48 flex items-center justify-center text-[9px] tracking-wider", style: { color: 'var(--text-ghost)' }, children: "No connections" }) }));
    }
    return (_jsx(ChartCard, { title: "Connections by User", subtitle: "active vs idle", children: _jsx(ResponsiveContainer, { width: "100%", height: 192, children: _jsxs(BarChart, { data: data, margin: { top: 4, right: 4, bottom: 0, left: -20 }, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "var(--border)", strokeOpacity: 0.4 }), _jsx(XAxis, { dataKey: "name", tick: { fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }, axisLine: { stroke: 'var(--border)' }, tickLine: false }), _jsx(YAxis, { tick: { fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }, axisLine: false, tickLine: false }), _jsx(Tooltip, { ...tooltipStyle }), _jsx(Legend, { wrapperStyle: { fontSize: 8, fontFamily: 'JetBrains Mono' } }), _jsx(Bar, { dataKey: "active", name: "Active", fill: "#3b82f6", radius: [2, 2, 0, 0] }), _jsx(Bar, { dataKey: "idle", name: "Idle", fill: "#1e3a5f", radius: [2, 2, 0, 0] })] }) }) }));
});
export const StorageChart = memo(function StorageChart({ databases, loading, }) {
    const tooltipStyle = useMemo(() => getTooltipStyle(), []);
    const data = useMemo(() => databases.map(d => ({
        name: d.name.length > 10 ? d.name.slice(0, 10) + '...' : d.name,
        sizeGb: parseFloat((d.sizeMb / 1024).toFixed(2)),
    })), [databases]);
    if (loading)
        return _jsx(ChartCard, { title: "Storage by Database", children: _jsx(ChartSkeleton, {}) });
    return (_jsx(ChartCard, { title: "Storage by Database", subtitle: "GB", children: _jsx(ResponsiveContainer, { width: "100%", height: 192, children: _jsxs(BarChart, { data: data, margin: { top: 4, right: 4, bottom: 0, left: -20 }, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "var(--border)", strokeOpacity: 0.4 }), _jsx(XAxis, { dataKey: "name", tick: { fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }, axisLine: { stroke: 'var(--border)' }, tickLine: false }), _jsx(YAxis, { unit: " GB", tick: { fontSize: 8, fill: 'var(--text-ghost)', fontFamily: 'JetBrains Mono' }, axisLine: false, tickLine: false }), _jsx(Tooltip, { ...tooltipStyle, formatter: (v) => [`${v} GB`] }), _jsx(Legend, { wrapperStyle: { fontSize: 8, fontFamily: 'JetBrains Mono' } }), _jsx(Bar, { dataKey: "sizeGb", name: "Size", fill: "var(--accent)", radius: [2, 2, 0, 0] })] }) }) }));
});
