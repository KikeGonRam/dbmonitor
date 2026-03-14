import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function EmptyState({ icon = '◎', title, message, action }) {
    return (_jsxs("div", { className: "flex flex-col items-center justify-center py-12 px-4 text-center", children: [_jsx("span", { className: "text-3xl mb-3 opacity-30", children: icon }), _jsx("p", { className: "text-[10px] tracking-[0.2em] uppercase font-bold mb-1", style: { color: 'var(--text-muted)' }, children: title }), message && (_jsx("p", { className: "text-[9px] tracking-wider max-w-xs", style: { color: 'var(--text-ghost)' }, children: message })), action && (_jsx("button", { onClick: action.onClick, className: "mt-4 px-3 py-1.5 rounded text-[9px] tracking-widest uppercase font-bold border transition-colors duration-150", style: { borderColor: 'var(--border)', color: 'var(--text-muted)' }, onMouseEnter: e => {
                    ;
                    e.currentTarget.style.borderColor = 'var(--accent)';
                    e.currentTarget.style.color = 'var(--accent-bright)';
                }, onMouseLeave: e => {
                    ;
                    e.currentTarget.style.borderColor = 'var(--border)';
                    e.currentTarget.style.color = 'var(--text-muted)';
                }, children: action.label }))] }));
}
