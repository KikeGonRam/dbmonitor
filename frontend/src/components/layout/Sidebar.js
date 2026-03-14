import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { NavLink } from 'react-router-dom';
import { useDbEngine } from '@/context/DbEngineContext';
import { useAlerts } from '@/context/AlertContext';
import { cn } from '@/utils/helpers';
const Icon = {
    Dashboard: () => (_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "w-4 h-4", children: [_jsx("rect", { x: "3", y: "3", width: "7", height: "7", rx: "1" }), _jsx("rect", { x: "14", y: "3", width: "7", height: "7", rx: "1" }), _jsx("rect", { x: "3", y: "14", width: "7", height: "7", rx: "1" }), _jsx("rect", { x: "14", y: "14", width: "7", height: "7", rx: "1" })] })),
    Connections: () => (_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "w-4 h-4", children: [_jsx("circle", { cx: "6", cy: "6", r: "2" }), _jsx("circle", { cx: "18", cy: "6", r: "2" }), _jsx("circle", { cx: "18", cy: "18", r: "2" }), _jsx("circle", { cx: "6", cy: "18", r: "2" }), _jsx("path", { d: "M8 6h8M18 8v8M16 18H8M6 16V8" })] })),
    Queries: () => (_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "w-4 h-4", children: [_jsx("path", { d: "M4 6h16M4 10h16M4 14h10M4 18h6" }), _jsx("circle", { cx: "19", cy: "17", r: "3" }), _jsx("path", { d: "m21.5 19.5-1.5-1.5" })] })),
    Storage: () => (_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "w-4 h-4", children: [_jsx("ellipse", { cx: "12", cy: "5", rx: "9", ry: "3" }), _jsx("path", { d: "M3 5v4c0 1.657 4.03 3 9 3s9-1.343 9-3V5" }), _jsx("path", { d: "M3 9v4c0 1.657 4.03 3 9 3s9-1.343 9-3V9" }), _jsx("path", { d: "M3 13v4c0 1.657 4.03 3 9 3s9-1.343 9-3v-4" })] })),
    Alerts: () => (_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "w-4 h-4", children: [_jsx("path", { d: "M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" }), _jsx("line", { x1: "12", y1: "9", x2: "12", y2: "13" }), _jsx("line", { x1: "12", y1: "17", x2: "12.01", y2: "17" })] })),
    MySQL: () => (_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "w-4 h-4", children: [_jsx("ellipse", { cx: "12", cy: "6", rx: "8", ry: "3" }), _jsx("path", { d: "M4 6v6c0 1.657 3.582 3 8 3s8-1.343 8-3V6" }), _jsx("path", { d: "M4 12v6c0 1.657 3.582 3 8 3s8-1.343 8-3v-6" })] })),
    Mongo: () => (_jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "w-4 h-4", children: _jsx("path", { d: "M12 2C8 2 6 6 6 9c0 3.5 2 5.5 4 7l1 5h2l1-5c2-1.5 4-3.5 4-7 0-3-2-7-6-7z" }) })),
    Chevron: ({ collapsed }) => (_jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, className: cn('w-3 h-3 transition-transform duration-300', collapsed && 'rotate-180'), children: _jsx("path", { d: "M15 18l-6-6 6-6" }) })),
};
const NAV_ITEMS = [
    { to: '/', label: 'Overview', icon: Icon.Dashboard },
    { to: '/queries', label: 'Slow Queries', icon: Icon.Queries },
    { to: '/connections', label: 'Connections', icon: Icon.Connections },
    { to: '/storage', label: 'Storage', icon: Icon.Storage },
    { to: '/alerts', label: 'Alerts', icon: Icon.Alerts, badge: true },
];
const ENGINE_ITEMS = [
    { to: '/mysql', label: 'MySQL', icon: Icon.MySQL, engine: 'mysql' },
    { to: '/mongodb', label: 'MongoDB', icon: Icon.Mongo, engine: 'mongodb' },
];
export default function Sidebar({ collapsed, onToggle, onNavClick }) {
    const { setEngine } = useDbEngine();
    const { activeCount } = useAlerts();
    return (_jsxs("aside", { className: cn('flex flex-col h-screen shrink-0 border-r transition-all duration-300', collapsed ? 'w-14' : 'w-[200px]'), style: {
            background: 'var(--sidebar-bg)',
            borderColor: 'var(--border)',
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        }, children: [_jsxs("div", { className: "flex items-center h-12 px-3 shrink-0 border-b", style: { borderColor: 'var(--border)' }, children: [_jsx("div", { className: "w-7 h-7 rounded flex items-center justify-center shrink-0", style: { background: 'var(--accent-dim)' }, children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", className: "w-4 h-4", children: [_jsx("rect", { x: "3", y: "3", width: "4", height: "4", fill: "var(--accent-bright)" }), _jsx("rect", { x: "10", y: "3", width: "4", height: "4", fill: "var(--accent)" }), _jsx("rect", { x: "17", y: "3", width: "4", height: "4", fill: "var(--accent-dim)" }), _jsx("rect", { x: "3", y: "10", width: "4", height: "11", fill: "var(--accent-bright)", opacity: "0.5" }), _jsx("rect", { x: "10", y: "7", width: "4", height: "14", fill: "var(--accent)", opacity: "0.7" }), _jsx("rect", { x: "17", y: "5", width: "4", height: "16", fill: "var(--accent-dim)" })] }) }), !collapsed && (_jsxs("div", { className: "ml-2.5 overflow-hidden", children: [_jsxs("div", { className: "text-[11px] font-bold tracking-[0.15em] uppercase whitespace-nowrap", style: { color: 'var(--text-primary)' }, children: ["DB", _jsx("span", { style: { color: 'var(--accent)' }, children: "Monitor" })] }), _jsx("div", { className: "text-[7px] tracking-[0.2em] uppercase whitespace-nowrap", style: { color: 'var(--text-ghost)' }, children: "v3.0 observability" })] }))] }), _jsxs("nav", { className: "flex-1 px-2 pt-3 space-y-0.5 overflow-y-auto overflow-x-hidden", children: [!collapsed && (_jsx("span", { className: "text-[8px] tracking-[0.2em] uppercase px-2 block mb-2", style: { color: 'var(--text-faint)' }, children: "Navigation" })), NAV_ITEMS.map(({ to, label, icon: IconComp, badge }) => (_jsxs(NavLink, { to: to, end: to === '/', onClick: onNavClick, className: () => cn('group flex items-center gap-2.5 px-2 py-2 rounded text-[11px] tracking-wider', 'transition-all duration-150 relative', collapsed && 'justify-center'), style: ({ isActive }) => isActive
                            ? {
                                background: 'var(--accent-active)',
                                color: 'var(--accent-bright)',
                                borderLeft: '2px solid var(--accent)',
                                paddingLeft: collapsed ? undefined : '6px',
                            }
                            : {
                                color: 'var(--text-muted)',
                            }, onMouseEnter: e => {
                            const el = e.currentTarget;
                            if (!el.style.borderLeft)
                                el.style.background = 'var(--bg-hover)';
                        }, onMouseLeave: e => {
                            const el = e.currentTarget;
                            if (!el.style.borderLeft)
                                el.style.background = '';
                        }, children: [_jsx("span", { className: "shrink-0", children: _jsx(IconComp, {}) }), !collapsed && _jsx("span", { className: "truncate", children: label }), badge && activeCount > 0 && (_jsx("span", { className: cn('ml-auto text-[8px] font-bold rounded px-1 py-0.5 text-white shrink-0', collapsed && 'absolute -top-1 -right-1 ml-0'), style: { background: 'var(--danger)' }, children: activeCount }))] }, to))), _jsxs("div", { className: "pt-3", children: [!collapsed && (_jsx("span", { className: "text-[8px] tracking-[0.2em] uppercase px-2 block mb-2", style: { color: 'var(--text-faint)' }, children: "Drill-Down" })), ENGINE_ITEMS.map(({ to, label, icon: IconComp, engine: eng }) => (_jsxs(NavLink, { to: to, onClick: () => {
                                    setEngine(eng);
                                    onNavClick?.();
                                }, className: cn('group flex items-center gap-2.5 px-2 py-2 rounded text-[11px] tracking-wider', 'transition-all duration-150', collapsed && 'justify-center'), style: ({ isActive }) => isActive
                                    ? { background: 'var(--accent-active)', color: 'var(--accent-bright)',
                                        borderLeft: '2px solid var(--accent)', paddingLeft: collapsed ? undefined : '6px' }
                                    : { color: 'var(--text-muted)' }, onMouseEnter: e => {
                                    const el = e.currentTarget;
                                    if (!el.style.borderLeft)
                                        el.style.background = 'var(--bg-hover)';
                                }, onMouseLeave: e => {
                                    const el = e.currentTarget;
                                    if (!el.style.borderLeft)
                                        el.style.background = '';
                                }, children: [_jsx("span", { className: "shrink-0", children: _jsx(IconComp, {}) }), !collapsed && _jsx("span", { className: "truncate", children: label })] }, to)))] })] }), _jsx("div", { className: "p-2 border-t", style: { borderColor: 'var(--border)' }, children: _jsxs("button", { onClick: onToggle, className: "w-full flex items-center justify-center py-2 rounded\n                     transition-colors duration-150", style: { color: 'var(--text-faint)' }, onMouseEnter: e => { e.currentTarget.style.background = 'var(--bg-hover)'; }, onMouseLeave: e => { e.currentTarget.style.background = ''; }, children: [_jsx(Icon.Chevron, { collapsed: !collapsed }), !collapsed && (_jsx("span", { className: "ml-2 text-[9px] tracking-widest uppercase", children: "Collapse" }))] }) })] }));
}
