import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useMemo, useCallback } from 'react';
import { fetchMongoDetail } from '@/utils/api';
import { cn, formatNumber, formatUptime } from '@/utils/helpers';
// ─────────────────────────────────────────────────────────────────────────────
// Sub-componentes
// ─────────────────────────────────────────────────────────────────────────────
function CappedBadge({ capped }) {
    if (!capped)
        return _jsx("span", { className: "text-[9px] text-[#1e2940]", children: "\u2014" });
    return (_jsx("span", { className: "text-[8px] tracking-widest uppercase font-bold px-1.5 py-0.5 rounded border\r\n                     bg-[#1a0f00] text-[#f59e0b] border-[#3d2800]", children: "capped" }));
}
function formatDocSize(bytes) {
    if (bytes >= 1048576)
        return `${(bytes / 1048576).toFixed(2)} MB`;
    if (bytes >= 1024)
        return `${(bytes / 1024).toFixed(1)} KB`;
    return `${bytes} B`;
}
// ── AvgDocSize mini barra ─────────────────────────────────────────────────────
function DocSizeBar({ bytes, maxBytes }) {
    const pct = maxBytes > 0 ? Math.min((bytes / maxBytes) * 100, 100) : 0;
    const color = bytes > 102400 ? '#ef4444' : bytes > 10240 ? '#f59e0b' : '#3b82f6';
    return (_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: "w-14 h-1 rounded bg-[#0d1424] overflow-hidden shrink-0", children: _jsx("div", { className: "h-full rounded", style: { width: `${pct}%`, background: color } }) }), _jsx("span", { className: "text-[9px] tracking-wider font-bold", style: { color }, children: formatDocSize(bytes) })] }));
}
// ── Storage distribution bar ──────────────────────────────────────────────────
const DB_COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#6b7280'];
function DbStorageBar({ databases }) {
    const total = databases.reduce((s, db) => s + db.sizeMb, 0) || 1;
    const fmtMb = (mb) => mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(1)} MB`;
    return (_jsxs("div", { className: "rounded border border-[#1e2940] bg-[#0a0e17] p-4 space-y-3", children: [_jsx("span", { className: "text-[9px] tracking-[0.15em] text-[#10b981] uppercase font-bold block", children: "Storage Distribution" }), _jsx("div", { className: "flex h-2 rounded overflow-hidden gap-[1px]", children: databases.map((db, i) => (_jsx("div", { style: {
                        width: `${(db.sizeMb / total) * 100}%`,
                        background: DB_COLORS[i % DB_COLORS.length],
                    }, title: `${db.name}: ${fmtMb(db.sizeMb)}` }, db.name))) }), _jsx("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-y-2 gap-x-4", children: databases.map((db, i) => {
                    const color = DB_COLORS[i % DB_COLORS.length];
                    return (_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [_jsx("span", { className: "w-2 h-2 rounded-sm shrink-0", style: { background: color } }), _jsx("span", { className: "text-[9px] tracking-wider text-[#475569] font-mono truncate", children: db.name })] }), _jsx("span", { className: "text-[9px] tracking-wider text-[#3b5280] shrink-0", children: fmtMb(db.sizeMb) })] }, db.name));
                }) })] }));
}
function CollectionsGrid({ collections }) {
    const [expanded, setExpanded] = useState(null);
    const [sortKey, setSortKey] = useState('totalSizeMb');
    const [sortDir, setSortDir] = useState('desc');
    const maxAvgDoc = useMemo(() => Math.max(...collections.map(c => c.avgDocSizeBytes), 1), [collections]);
    const sorted = useMemo(() => [...collections].sort((a, b) => {
        const av = a[sortKey], bv = b[sortKey];
        if (typeof av === 'boolean' && typeof bv === 'boolean')
            return sortDir === 'desc' ? Number(bv) - Number(av) : Number(av) - Number(bv);
        if (typeof av === 'number' && typeof bv === 'number')
            return sortDir === 'desc' ? bv - av : av - bv;
        return sortDir === 'desc'
            ? String(bv).localeCompare(String(av))
            : String(av).localeCompare(String(bv));
    }), [collections, sortKey, sortDir]);
    const toggleSort = (k) => {
        if (sortKey === k)
            setSortDir(d => d === 'desc' ? 'asc' : 'desc');
        else {
            setSortKey(k);
            setSortDir('desc');
        }
    };
    const Th = ({ label, k }) => (_jsxs("button", { onClick: () => toggleSort(k), className: cn('flex items-center gap-1 text-[8px] tracking-[0.15em] uppercase font-bold transition-colors', sortKey === k ? 'text-[#10b981]' : 'text-[#3b5280] hover:text-[#475569]'), children: [label, sortKey === k && _jsx("span", { children: sortDir === 'desc' ? '↓' : '↑' })] }));
    const fmtMb = (mb) => mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(1)} MB`;
    return (_jsxs("div", { className: "rounded border border-[#1e2940] bg-[#0a0e17] overflow-hidden", children: [_jsxs("div", { className: "grid grid-cols-[1.6fr_90px_160px_90px_65px_80px] gap-2\r\n                      border-b border-[#1e2940] bg-[#060a12] px-4 py-2.5 items-center", children: [_jsx(Th, { label: "Collection", k: "name" }), _jsx(Th, { label: "Docs", k: "documentCount" }), _jsx(Th, { label: "Avg Doc Size", k: "avgDocSizeBytes" }), _jsx(Th, { label: "Size", k: "totalSizeMb" }), _jsx(Th, { label: "Idx", k: "indexes" }), _jsx(Th, { label: "Capped", k: "capped" })] }), sorted.length === 0 ? (_jsx("div", { className: "py-10 text-center text-[9px] tracking-wider text-[#2d4060]", children: "No collections" })) : sorted.map(col => {
                const isOpen = expanded === col.name;
                return (_jsxs("div", { children: [_jsxs("div", { onClick: () => setExpanded(isOpen ? null : col.name), className: "grid grid-cols-[1.6fr_90px_160px_90px_65px_80px] gap-2\r\n                         border-b border-[#0d1424] px-4 py-2.5 items-center\r\n                         cursor-pointer hover:bg-[#0d1424] transition-colors", children: [_jsx("span", { className: "text-[10px] tracking-wider text-[#64748b] truncate font-mono", children: col.name }), _jsx("span", { className: "text-[10px] tracking-wider text-[#475569]", children: formatNumber(col.documentCount) }), _jsx(DocSizeBar, { bytes: col.avgDocSizeBytes, maxBytes: maxAvgDoc }), _jsx("span", { className: "text-[10px] tracking-wider text-[#475569]", children: fmtMb(col.totalSizeMb) }), _jsx("span", { className: "text-[10px] tracking-wider text-[#3b5280]", children: col.indexes }), _jsx(CappedBadge, { capped: col.capped })] }), isOpen && (_jsxs("div", { className: "bg-[#060a12] border-b border-[#1e2940] px-6 py-4 space-y-3", children: [_jsx("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-3", children: [
                                        { label: 'Documents', value: formatNumber(col.documentCount) },
                                        { label: 'Avg Doc Size', value: formatDocSize(col.avgDocSizeBytes) },
                                        { label: 'Total Size', value: fmtMb(col.totalSizeMb) },
                                        { label: 'Indexes', value: String(col.indexes) },
                                    ].map(({ label, value }) => (_jsxs("div", { className: "bg-[#0a0e17] border border-[#1e2940] rounded p-3", children: [_jsx("div", { className: "text-[8px] tracking-[0.15em] text-[#3b5280] uppercase mb-1", children: label }), _jsx("div", { className: "text-[11px] tracking-wider text-[#10b981] font-bold truncate", children: value })] }, label))) }), _jsx("div", { className: "px-3 py-2 rounded bg-[#0a0e17] border border-[#1e2940]", children: _jsxs("span", { className: "text-[8px] tracking-wider text-[#2d4060]", children: ["Estimated raw data:", ' ', _jsx("span", { className: "text-[#3b5280]", children: formatDocSize(col.avgDocSizeBytes * col.documentCount) }), col.capped && (_jsx("span", { className: "ml-3 text-[#f59e0b]", children: "\u00B7 Capped \u2014 circular buffer, size-bounded" }))] }) })] }))] }, col.name));
            })] }));
}
// ── Skeleton ──────────────────────────────────────────────────────────────────
function Skeleton() {
    return (_jsxs("div", { className: "space-y-5 animate-pulse", style: { fontFamily: "'JetBrains Mono', monospace" }, children: [_jsxs("div", { className: "flex justify-between items-start", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("div", { className: "w-32 h-4 rounded bg-[#1e2940]" }), _jsx("div", { className: "w-40 h-3 rounded bg-[#1e2940]" })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("div", { className: "w-24 h-10 rounded bg-[#1e2940]" }), _jsx("div", { className: "w-24 h-10 rounded bg-[#1e2940]" })] })] }), _jsx("div", { className: "h-28 rounded bg-[#0d1424]" }), _jsxs("div", { className: "flex gap-4", children: [_jsx("div", { className: "w-44 shrink-0 space-y-1.5", children: [...Array(4)].map((_, i) => _jsx("div", { className: "h-14 rounded bg-[#0d1424]" }, i)) }), _jsxs("div", { className: "flex-1 space-y-3", children: [_jsx("div", { className: "h-12 rounded bg-[#0d1424]" }), _jsx("div", { className: "h-64 rounded bg-[#0d1424]" })] })] })] }));
}
// ── Page principal ────────────────────────────────────────────────────────────
export default function MongoPage() {
    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);
    const [error, setError] = useState(null);
    const load = useCallback(async () => {
        setError(null);
        try {
            const d = await fetchMongoDetail();
            setDetail(d);
            if (d.databases?.length > 0) {
                setSelected(prev => prev ?? d.databases[0].name);
            }
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load MongoDB detail');
            console.error('MongoDB detail error:', err);
        }
    }, []);
    useEffect(() => {
        load().finally(() => setLoading(false));
        window.addEventListener('dbm:refresh', load);
        return () => window.removeEventListener('dbm:refresh', load);
    }, [load]);
    const activeDb = detail?.databases.find(db => db.name === selected);
    const fmtMb = (mb) => mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(1)} MB`;
    if (loading)
        return _jsx(Skeleton, {});
    if (!detail) {
        return (_jsx("div", { className: "py-16 text-center text-[9px] tracking-wider text-[#2d4060]", style: { fontFamily: "'JetBrains Mono', monospace" }, children: "Could not load MongoDB data \u00B7 check backend connection" }));
    }
    return (_jsxs("div", { className: "space-y-5", style: { fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }, children: [_jsxs("div", { className: "flex items-start justify-between gap-4", children: [_jsxs("div", { className: "space-y-0.5", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-[11px] tracking-[0.2em] text-[#10b981] uppercase font-bold", children: "MongoDB" }), _jsxs("span", { className: "text-[8px] tracking-wider text-[#2d4060] px-1.5 py-0.5\r\n                            rounded border border-[#1e2940]", children: ["v", detail.version] }), _jsx("span", { className: "text-[8px] tracking-wider text-[#10b981] px-1.5 py-0.5\r\n                            rounded border border-[#0a2d1e] bg-[#040e0a]", children: "\u25CF online" })] }), _jsxs("p", { className: "text-[8px] tracking-wider text-[#2d4060]", children: ["uptime: ", formatUptime(detail.uptime)] })] }), _jsx("div", { className: "flex gap-2 shrink-0", children: [
                            { label: 'Databases', value: detail.totalDatabases },
                            { label: 'Collections', value: detail.totalCollections },
                        ].map(({ label, value }) => (_jsxs("div", { className: "text-right px-3 py-1.5 rounded border border-[#1e2940] bg-[#0a0e17]", children: [_jsx("div", { className: "text-[14px] font-bold tracking-tight text-[#10b981]", children: value }), _jsx("div", { className: "text-[7px] tracking-[0.15em] text-[#3b5280] uppercase", children: label })] }, label))) })] }), _jsx(DbStorageBar, { databases: detail.databases }), error && (_jsxs("div", { className: "rounded border px-4 py-2 text-[9px] tracking-wider", style: { borderColor: 'var(--danger-border)', background: 'var(--danger-bg)', color: 'var(--danger)' }, children: ["Mongo detail request failed: ", error] })), _jsxs("div", { className: "flex gap-4", children: [_jsxs("div", { className: "w-44 shrink-0 space-y-0.5", children: [_jsx("div", { className: "text-[8px] tracking-[0.2em] text-[#2d4060] uppercase px-2 mb-2", children: "Databases" }), detail.databases.map(db => {
                                const active = db.name === selected;
                                return (_jsxs("button", { onClick: () => setSelected(db.name), className: cn('w-full text-left px-3 py-2.5 rounded border transition-all duration-150', active
                                        ? 'border-[#0a2d1e] bg-[#040e0a] border-l-2 border-l-[#10b981]'
                                        : 'border-transparent hover:border-[#1e2940] hover:bg-[#0d1424]'), children: [_jsx("div", { className: "text-[10px] tracking-wider text-[#64748b] truncate font-mono", children: db.name }), _jsxs("div", { className: "flex justify-between mt-0.5", children: [_jsxs("span", { className: "text-[8px] text-[#2d4060]", children: [db.collectionCount, " coll."] }), _jsx("span", { className: "text-[8px] text-[#3b5280]", children: fmtMb(db.sizeMb) })] })] }, db.name));
                            })] }), _jsx("div", { className: "flex-1 min-w-0 space-y-4", children: activeDb ? (_jsxs(_Fragment, { children: [_jsxs("div", { className: "flex items-center flex-wrap gap-3 px-4 py-3\r\n                              rounded border border-[#1e2940] bg-[#0a0e17]", children: [_jsx("span", { className: "text-[12px] tracking-wider text-[#e2e8f0] font-bold font-mono", children: activeDb.name }), _jsxs("span", { className: "ml-auto text-[8px] tracking-widest uppercase text-[#3b5280]", children: [activeDb.collectionCount, " collections \u00B7 ", fmtMb(activeDb.sizeMb)] })] }), _jsx(CollectionsGrid, { collections: activeDb.collections })] })) : (_jsx("div", { className: "py-20 text-center text-[9px] tracking-wider text-[#2d4060]", children: "\u2190 Select a database" })) })] })] }));
}
