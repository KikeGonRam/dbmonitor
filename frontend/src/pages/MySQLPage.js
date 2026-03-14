import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useMemo } from 'react';
import { fetchMysqlDetail } from '@/utils/api';
import { cn, formatNumber, formatUptime } from '@/utils/helpers';
// ─────────────────────────────────────────────────────────────────────────────
// Sub-componentes
// ─────────────────────────────────────────────────────────────────────────────
const ENGINE_STYLE = {
    InnoDB: 'bg-[#0a1628] text-[#60a5fa] border-[#1a3d6b]',
    MyISAM: 'bg-[#1a0a28] text-[#a78bfa] border-[#3d1a5c]',
    MEMORY: 'bg-[#0a1a10] text-[#34d399] border-[#1a4028]',
    CSV: 'bg-[#1a1a0a] text-[#fbbf24] border-[#3d3a00]',
    ARCHIVE: 'bg-[#0f0f0f] text-[#6b7280] border-[#1f1f1f]',
};
const ENGINE_COLOR = {
    InnoDB: '#3b82f6', MyISAM: '#8b5cf6', MEMORY: '#10b981', CSV: '#f59e0b', ARCHIVE: '#6b7280',
};
function EngineBadge({ engine }) {
    return (_jsx("span", { className: cn('text-[8px] tracking-widest uppercase font-bold px-1.5 py-0.5 rounded border whitespace-nowrap', ENGINE_STYLE[engine]), children: engine }));
}
// ── Engine breakdown ──────────────────────────────────────────────────────────
function EngineBreakdown({ tables }) {
    const counts = tables.reduce((acc, t) => {
        acc[t.engine] = (acc[t.engine] ?? 0) + 1;
        return acc;
    }, {});
    const total = tables.length || 1;
    return (_jsxs("div", { className: "rounded border border-[#1e2940] bg-[#0a0e17] p-4 space-y-3", children: [_jsx("span", { className: "text-[9px] tracking-[0.15em] text-[#60a5fa] uppercase font-bold block", children: "Storage Engine Distribution" }), _jsx("div", { className: "flex h-2 rounded overflow-hidden gap-[1px]", children: Object.entries(counts).map(([eng, count]) => (_jsx("div", { style: { width: `${(count / total) * 100}%`, background: ENGINE_COLOR[eng] ?? '#1e2940' }, title: `${eng}: ${count} tables` }, eng))) }), _jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-y-2 gap-x-4", children: Object.entries(counts).map(([eng, count]) => {
                    const color = ENGINE_COLOR[eng] ?? '#1e2940';
                    return (_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [_jsx("span", { className: "w-2 h-2 rounded-sm shrink-0", style: { background: color } }), _jsx("span", { className: "text-[9px] tracking-wider text-[#475569] truncate", children: eng })] }), _jsxs("div", { className: "flex items-center gap-2 shrink-0", children: [_jsx("div", { className: "w-14 h-1 rounded bg-[#0d1424] overflow-hidden", children: _jsx("div", { className: "h-full rounded", style: { width: `${(count / total) * 100}%`, background: color } }) }), _jsxs("span", { className: "text-[9px] tracking-wider text-[#3b5280] w-10 text-right", children: [count, "t"] })] })] }, eng));
                }) })] }));
}
// ── Tabla de tables con sort y expand ─────────────────────────────────────────
function TablesGrid({ tables }) {
    const [expanded, setExpanded] = useState(null);
    const [sortKey, setSortKey] = useState('dataSizeMb');
    const [sortDir, setSortDir] = useState('desc');
    const sorted = useMemo(() => [...tables].sort((a, b) => {
        const av = a[sortKey], bv = b[sortKey];
        if (typeof av === 'number' && typeof bv === 'number')
            return sortDir === 'desc' ? bv - av : av - bv;
        return sortDir === 'desc'
            ? String(bv).localeCompare(String(av))
            : String(av).localeCompare(String(bv));
    }), [tables, sortKey, sortDir]);
    const toggleSort = (k) => {
        if (sortKey === k)
            setSortDir(d => d === 'desc' ? 'asc' : 'desc');
        else {
            setSortKey(k);
            setSortDir('desc');
        }
    };
    const Th = ({ label, k }) => (_jsxs("button", { onClick: () => toggleSort(k), className: cn('flex items-center gap-1 text-[8px] tracking-[0.15em] uppercase font-bold transition-colors', sortKey === k ? 'text-[#60a5fa]' : 'text-[#3b5280] hover:text-[#475569]'), children: [label, sortKey === k && _jsx("span", { children: sortDir === 'desc' ? '↓' : '↑' })] }));
    const fmtMb = (mb) => mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb.toFixed(1)} MB`;
    return (_jsxs("div", { className: "rounded border border-[#1e2940] bg-[#0a0e17] overflow-hidden", children: [_jsxs("div", { className: "grid grid-cols-[1.8fr_80px_80px_80px_90px_130px] gap-2\r\n                      border-b border-[#1e2940] bg-[#060a12] px-4 py-2.5 items-center", children: [_jsx(Th, { label: "Table", k: "name" }), _jsx(Th, { label: "Rows", k: "rows" }), _jsx(Th, { label: "Data", k: "dataSizeMb" }), _jsx(Th, { label: "Index", k: "indexSizeMb" }), _jsx("span", { className: "text-[8px] tracking-[0.15em] text-[#3b5280] uppercase font-bold", children: "Engine" }), _jsx("span", { className: "text-[8px] tracking-[0.15em] text-[#3b5280] uppercase font-bold", children: "Collation" })] }), sorted.length === 0 ? (_jsx("div", { className: "py-10 text-center text-[9px] tracking-wider text-[#2d4060]", children: "No tables" })) : sorted.map(t => {
                const isOpen = expanded === t.name;
                const totalMb = t.dataSizeMb + t.indexSizeMb;
                const dataPct = totalMb > 0 ? (t.dataSizeMb / totalMb) * 100 : 0;
                return (_jsxs("div", { children: [_jsxs("div", { onClick: () => setExpanded(isOpen ? null : t.name), className: "grid grid-cols-[1.8fr_80px_80px_80px_90px_130px] gap-2\r\n                         border-b border-[#0d1424] px-4 py-2.5 items-center\r\n                         cursor-pointer hover:bg-[#0d1424] transition-colors", children: [_jsx("span", { className: "text-[10px] tracking-wider text-[#64748b] truncate font-mono", children: t.name }), _jsx("span", { className: "text-[10px] tracking-wider text-[#475569]", children: formatNumber(t.rows) }), _jsx("span", { className: "text-[10px] tracking-wider text-[#475569]", children: fmtMb(t.dataSizeMb) }), _jsx("span", { className: "text-[10px] tracking-wider text-[#3b5280]", children: fmtMb(t.indexSizeMb) }), _jsx(EngineBadge, { engine: t.engine }), _jsx("span", { className: "text-[9px] tracking-wider text-[#2d4060] truncate", children: t.collation })] }), isOpen && (_jsxs("div", { className: "bg-[#060a12] border-b border-[#1e2940] px-6 py-4 space-y-3", children: [_jsx("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-3", children: [
                                        { label: 'Total Size', value: fmtMb(totalMb) },
                                        { label: 'Index Ratio', value: `${((t.indexSizeMb / (totalMb || 1)) * 100).toFixed(0)}%` },
                                        { label: 'Engine', value: t.engine },
                                        { label: 'Collation', value: t.collation },
                                    ].map(({ label, value }) => (_jsxs("div", { className: "bg-[#0a0e17] border border-[#1e2940] rounded p-3", children: [_jsx("div", { className: "text-[8px] tracking-[0.15em] text-[#3b5280] uppercase mb-1", children: label }), _jsx("div", { className: "text-[11px] tracking-wider text-[#60a5fa] font-bold truncate", children: value })] }, label))) }), _jsxs("div", { className: "space-y-1", children: [_jsxs("div", { className: "flex justify-between text-[8px] tracking-wider text-[#2d4060]", children: [_jsxs("span", { children: ["Data \u2014 ", fmtMb(t.dataSizeMb)] }), _jsxs("span", { children: ["Index \u2014 ", fmtMb(t.indexSizeMb)] })] }), _jsxs("div", { className: "flex h-1.5 rounded overflow-hidden bg-[#0d1424]", children: [_jsx("div", { className: "h-full bg-[#3b82f6]", style: { width: `${dataPct}%` } }), _jsx("div", { className: "h-full bg-[#8b5cf6]", style: { width: `${100 - dataPct}%` } })] }), _jsxs("div", { className: "flex gap-4 text-[8px] tracking-wider text-[#2d4060]", children: [_jsxs("span", { className: "flex items-center gap-1", children: [_jsx("span", { className: "w-2 h-1 bg-[#3b82f6] rounded-sm inline-block" }), "Data"] }), _jsxs("span", { className: "flex items-center gap-1", children: [_jsx("span", { className: "w-2 h-1 bg-[#8b5cf6] rounded-sm inline-block" }), "Index"] })] })] })] }))] }, t.name));
            })] }));
}
// ── Skeleton ──────────────────────────────────────────────────────────────────
function Skeleton() {
    return (_jsxs("div", { className: "space-y-5 animate-pulse", style: { fontFamily: "'JetBrains Mono', monospace" }, children: [_jsxs("div", { className: "flex justify-between items-start", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("div", { className: "w-28 h-4 rounded bg-[#1e2940]" }), _jsx("div", { className: "w-40 h-3 rounded bg-[#1e2940]" })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("div", { className: "w-20 h-10 rounded bg-[#1e2940]" }), _jsx("div", { className: "w-20 h-10 rounded bg-[#1e2940]" })] })] }), _jsxs("div", { className: "flex gap-4", children: [_jsx("div", { className: "w-44 shrink-0 space-y-1.5", children: [...Array(4)].map((_, i) => _jsx("div", { className: "h-14 rounded bg-[#0d1424]" }, i)) }), _jsxs("div", { className: "flex-1 space-y-3", children: [_jsx("div", { className: "h-12 rounded bg-[#0d1424]" }), _jsx("div", { className: "h-28 rounded bg-[#0d1424]" }), _jsx("div", { className: "h-64 rounded bg-[#0d1424]" })] })] })] }));
}
// ── Page principal ────────────────────────────────────────────────────────────
export default function MySQLPage() {
    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);
    const load = async () => {
        try {
            const d = await fetchMysqlDetail();
            setDetail(d);
            if (!selected && d.databases?.length > 0)
                setSelected(d.databases[0].name);
        }
        catch (err) {
            console.error('MySQL detail error:', err);
        }
    };
    useEffect(() => {
        load().finally(() => setLoading(false));
        window.addEventListener('dbm:refresh', load);
        return () => window.removeEventListener('dbm:refresh', load);
    }, []);
    const activeDb = detail?.databases.find(db => db.name === selected);
    const fmtMb = (mb) => mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(1)} MB`;
    if (loading)
        return _jsx(Skeleton, {});
    if (!detail) {
        return (_jsx("div", { className: "py-16 text-center text-[9px] tracking-wider text-[#2d4060]", style: { fontFamily: "'JetBrains Mono', monospace" }, children: "Could not load MySQL data \u00B7 check backend connection" }));
    }
    return (_jsxs("div", { className: "space-y-5", style: { fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }, children: [_jsxs("div", { className: "flex items-start justify-between gap-4", children: [_jsxs("div", { className: "space-y-0.5", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-[11px] tracking-[0.2em] text-[#60a5fa] uppercase font-bold", children: "MySQL" }), _jsxs("span", { className: "text-[8px] tracking-wider text-[#2d4060] px-1.5 py-0.5\r\n                            rounded border border-[#1e2940]", children: ["v", detail.version] }), _jsx("span", { className: "text-[8px] tracking-wider text-[#10b981] px-1.5 py-0.5\r\n                            rounded border border-[#0a2d1e] bg-[#040e0a]", children: "\u25CF online" })] }), _jsxs("p", { className: "text-[8px] tracking-wider text-[#2d4060]", children: ["uptime: ", formatUptime(detail.uptime)] })] }), _jsx("div", { className: "flex gap-2 shrink-0", children: [
                            { label: 'Databases', value: detail.totalDatabases },
                            { label: 'Tables', value: detail.totalTables },
                        ].map(({ label, value }) => (_jsxs("div", { className: "text-right px-3 py-1.5 rounded border border-[#1e2940] bg-[#0a0e17]", children: [_jsx("div", { className: "text-[14px] font-bold tracking-tight text-[#60a5fa]", children: value }), _jsx("div", { className: "text-[7px] tracking-[0.15em] text-[#3b5280] uppercase", children: label })] }, label))) })] }), _jsxs("div", { className: "flex gap-4", children: [_jsxs("div", { className: "w-44 shrink-0 space-y-0.5", children: [_jsx("div", { className: "text-[8px] tracking-[0.2em] text-[#2d4060] uppercase px-2 mb-2", children: "Databases" }), detail.databases.map(db => {
                                const active = db.name === selected;
                                return (_jsxs("button", { onClick: () => setSelected(db.name), className: cn('w-full text-left px-3 py-2.5 rounded border transition-all duration-150', active
                                        ? 'border-[#1a3d6b] bg-[#0a1628] border-l-2 border-l-[#3b82f6]'
                                        : 'border-transparent hover:border-[#1e2940] hover:bg-[#0d1424]'), children: [_jsx("div", { className: "text-[10px] tracking-wider text-[#64748b] truncate font-mono", children: db.name }), _jsxs("div", { className: "flex justify-between mt-0.5", children: [_jsxs("span", { className: "text-[8px] text-[#2d4060]", children: [db.tables.length, " tables"] }), _jsx("span", { className: "text-[8px] text-[#3b5280]", children: fmtMb(db.sizeMb) })] })] }, db.name));
                            })] }), _jsx("div", { className: "flex-1 min-w-0 space-y-4", children: activeDb ? (_jsxs(_Fragment, { children: [_jsxs("div", { className: "flex items-center flex-wrap gap-3 px-4 py-3\r\n                              rounded border border-[#1e2940] bg-[#0a0e17]", children: [_jsx("span", { className: "text-[12px] tracking-wider text-[#e2e8f0] font-bold font-mono", children: activeDb.name }), _jsxs("span", { className: "text-[8px] tracking-wider text-[#2d4060]", children: ["charset: ", activeDb.charset] }), _jsxs("span", { className: "text-[8px] tracking-wider text-[#2d4060]", children: ["collation: ", activeDb.collation] }), _jsxs("span", { className: "ml-auto text-[8px] tracking-widest uppercase text-[#3b5280]", children: [activeDb.tables.length, " tables \u00B7 ", fmtMb(activeDb.sizeMb)] })] }), activeDb.tables.length > 0 && (_jsx(EngineBreakdown, { tables: activeDb.tables })), _jsx(TablesGrid, { tables: activeDb.tables })] })) : (_jsx("div", { className: "py-20 text-center text-[9px] tracking-wider text-[#2d4060]", children: "\u2190 Select a database" })) })] })] }));
}
