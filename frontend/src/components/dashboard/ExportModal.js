import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { exportData } from '@/utils/api';
import { useDbEngine } from '@/context/DbEngineContext';
import { downloadBlob, cn } from '@/utils/helpers';
const SECTIONS = [
    { key: 'overview', label: 'Overview KPIs', description: 'Conexiones, queries activas, uptime' },
    { key: 'performance', label: 'Performance', description: 'CPU, memoria, I/O histórico' },
    { key: 'slowQueries', label: 'Slow Queries', description: 'Queries sobre threshold 1500ms' },
    { key: 'connections', label: 'Connections', description: 'Lista de conexiones activas' },
    { key: 'storage', label: 'Storage', description: 'Uso por base de datos' },
    { key: 'alerts', label: 'Alerts', description: 'Historial de alertas' },
];
export default function ExportModal({ onClose }) {
    const { engine, range } = useDbEngine();
    const [format, setFormat] = useState('json');
    const [sections, setSections] = useState(['overview', 'performance']);
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);
    const toggleSection = (key) => {
        setSections(prev => prev.includes(key) ? prev.filter(s => s !== key) : [...prev, key]);
    };
    const handleExport = async () => {
        if (sections.length === 0)
            return;
        setLoading(true);
        try {
            const blob = await exportData(format, sections, engine, range);
            const ext = format === 'json' ? 'json' : 'csv';
            downloadBlob(await blob.text(), `dbmonitor_${engine}_${range}_${Date.now()}.${ext}`, format === 'json' ? 'application/json' : 'text/csv');
            setDone(true);
            setTimeout(onClose, 1200);
        }
        catch (err) {
            console.error(err);
        }
        finally {
            setLoading(false);
        }
    };
    return (
    // Backdrop
    _jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4", style: { background: 'rgba(6,10,18,0.85)', backdropFilter: 'blur(4px)' }, onClick: e => { if (e.target === e.currentTarget)
            onClose(); }, children: _jsxs("div", { className: "w-full max-w-md bg-[#0a0e17] border border-[#1e2940] rounded\r\n                   shadow-[0_0_60px_rgba(59,130,246,0.08)] overflow-hidden", style: { fontFamily: "'JetBrains Mono', monospace" }, children: [_jsxs("div", { className: "flex items-center justify-between px-5 py-4 border-b border-[#1e2940]", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-[10px] tracking-[0.2em] text-[#60a5fa] uppercase font-bold", children: "Export Data" }), _jsxs("p", { className: "text-[8px] tracking-wider text-[#2d4060] mt-0.5", children: ["engine: ", engine, " \u00B7 range: ", range] })] }), _jsx("button", { onClick: onClose, className: "text-[#3b5280] hover:text-[#94a3b8] transition-colors p-1", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, className: "w-4 h-4", children: _jsx("path", { d: "M18 6 6 18M6 6l12 12" }) }) })] }), _jsxs("div", { className: "p-5 space-y-5", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[8px] tracking-[0.15em] text-[#3b5280] uppercase block", children: "Format" }), _jsx("div", { className: "flex gap-2", children: ['json', 'csv'].map(f => (_jsxs("button", { onClick: () => setFormat(f), className: cn('flex-1 py-2.5 rounded border text-[9px] tracking-widest uppercase font-bold transition-all', format === f
                                            ? 'bg-[#1a4fd6] border-[#1a4fd6] text-white shadow-[0_0_12px_rgba(59,130,246,0.2)]'
                                            : 'bg-transparent border-[#1e2940] text-[#3b5280] hover:text-[#64748b] hover:border-[#2d4060]'), children: [".", f] }, f))) })] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("label", { className: "text-[8px] tracking-[0.15em] text-[#3b5280] uppercase", children: "Sections" }), _jsx("button", { onClick: () => sections.length === SECTIONS.length
                                                ? setSections([])
                                                : setSections(SECTIONS.map(s => s.key)), className: "text-[8px] tracking-wider text-[#1a4fd6] hover:text-[#60a5fa] transition-colors", children: sections.length === SECTIONS.length ? 'Deselect all' : 'Select all' })] }), _jsx("div", { className: "space-y-1", children: SECTIONS.map(({ key, label, description }) => {
                                        const selected = sections.includes(key);
                                        return (_jsxs("button", { onClick: () => toggleSection(key), className: cn('w-full flex items-center gap-3 px-3 py-2.5 rounded border text-left transition-all', selected
                                                ? 'border-[#1a3d6b] bg-[#0a1628]'
                                                : 'border-[#1e2940] bg-transparent hover:bg-[#0d1424]'), children: [_jsx("span", { className: cn('w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition-all', selected ? 'border-[#3b82f6] bg-[#3b82f6]' : 'border-[#2d4060]'), children: selected && (_jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "white", strokeWidth: 3, className: "w-2 h-2", children: _jsx("path", { d: "M20 6 9 17l-5-5" }) })) }), _jsxs("div", { className: "min-w-0", children: [_jsx("div", { className: "text-[9px] tracking-wider text-[#64748b] font-bold", children: label }), _jsx("div", { className: "text-[8px] tracking-wider text-[#2d4060]", children: description })] })] }, key));
                                    }) })] }), _jsxs("div", { className: "flex items-center gap-3 pt-1", children: [_jsx("button", { onClick: onClose, className: "flex-1 py-2 rounded border border-[#1e2940] text-[9px] tracking-widest\r\n                         uppercase font-bold text-[#3b5280] hover:text-[#64748b] transition-colors", children: "Cancel" }), _jsx("button", { onClick: () => void handleExport(), disabled: loading || sections.length === 0 || done, className: cn('flex-1 py-2 rounded text-[9px] tracking-widest uppercase font-bold transition-all', done
                                        ? 'bg-[#0a2d1e] border border-[#0a2d1e] text-[#10b981]'
                                        : loading || sections.length === 0
                                            ? 'bg-[#0d1424] border border-[#1e2940] text-[#2d4060] cursor-not-allowed'
                                            : 'bg-[#1a4fd6] text-white hover:bg-[#2563eb] shadow-[0_0_12px_rgba(59,130,246,0.2)]'), children: done ? '✓ Downloaded' : loading ? 'Exporting…' : `Export .${format}` })] })] })] }) }));
}
