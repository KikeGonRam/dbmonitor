import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
const LockIcon = () => (_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "w-5 h-5", children: [_jsx("rect", { x: "3", y: "11", width: "18", height: "11", rx: "2", ry: "2" }), _jsx("path", { d: "M7 11V7a5 5 0 0110 0v4" })] }));
const EyeIcon = ({ open }) => open ? (_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "w-4 h-4", children: [_jsx("path", { d: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" }), _jsx("circle", { cx: "12", cy: "12", r: "3" })] })) : (_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "w-4 h-4", children: [_jsx("path", { d: "M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" }), _jsx("path", { d: "M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" }), _jsx("line", { x1: "1", y1: "1", x2: "23", y2: "23" })] }));
export default function LoginPage() {
    const { login, isLoading } = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [error, setError] = useState(null);
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            await login({ username, password });
            navigate('/', { replace: true });
        }
        catch {
            setError('Invalid credentials. Try admin / admin123');
        }
    };
    return (_jsxs("div", { className: "min-h-screen flex items-center justify-center p-4", style: {
            background: 'var(--bg-base)',
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        }, children: [_jsx("div", { className: "fixed inset-0 pointer-events-none", style: {
                    backgroundImage: `
            linear-gradient(var(--border) 1px, transparent 1px),
            linear-gradient(90deg, var(--border) 1px, transparent 1px)
          `,
                    backgroundSize: '40px 40px',
                    opacity: 0.3,
                }, "aria-hidden": "true" }), _jsx("div", { className: "fixed top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96\r\n                   rounded-full pointer-events-none", style: {
                    background: 'radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)',
                }, "aria-hidden": "true" }), _jsxs("div", { className: "relative w-full max-w-sm rounded border p-8 z-10", style: {
                    background: 'var(--bg-surface)',
                    borderColor: 'var(--border)',
                }, children: [_jsxs("div", { className: "flex flex-col items-center mb-8", children: [_jsx("div", { className: "w-12 h-12 rounded-lg flex items-center justify-center mb-3", style: { background: 'var(--accent-active)', color: 'var(--accent-bright)' }, children: _jsx(LockIcon, {}) }), _jsxs("h1", { className: "text-[13px] font-bold tracking-[0.2em] uppercase", style: { color: 'var(--text-primary)' }, children: ["DB", _jsx("span", { style: { color: 'var(--accent)' }, children: "Monitor" })] }), _jsx("p", { className: "text-[8px] tracking-[0.25em] uppercase mt-0.5", style: { color: 'var(--text-ghost)' }, children: "v3.0 \u00B7 observability platform" })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", noValidate: true, children: [_jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { htmlFor: "username", className: "block text-[8px] tracking-[0.2em] uppercase", style: { color: 'var(--text-faint)' }, children: "Username" }), _jsx("input", { id: "username", type: "text", autoComplete: "username", value: username, onChange: e => setUsername(e.target.value), className: "w-full px-3 py-2 rounded border text-[11px] tracking-wider outline-none\r\n                         transition-colors duration-150", style: {
                                            background: 'var(--bg-elevated)',
                                            borderColor: 'var(--border)',
                                            color: 'var(--text-primary)',
                                        }, onFocus: e => (e.target.style.borderColor = 'var(--border-focus)'), onBlur: e => (e.target.style.borderColor = 'var(--border)'), placeholder: "admin", required: true, "aria-required": "true" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { htmlFor: "password", className: "block text-[8px] tracking-[0.2em] uppercase", style: { color: 'var(--text-faint)' }, children: "Password" }), _jsxs("div", { className: "relative", children: [_jsx("input", { id: "password", type: showPw ? 'text' : 'password', autoComplete: "current-password", value: password, onChange: e => setPassword(e.target.value), className: "w-full px-3 py-2 pr-10 rounded border text-[11px] tracking-wider outline-none\r\n                           transition-colors duration-150", style: {
                                                    background: 'var(--bg-elevated)',
                                                    borderColor: 'var(--border)',
                                                    color: 'var(--text-primary)',
                                                }, onFocus: e => (e.target.style.borderColor = 'var(--border-focus)'), onBlur: e => (e.target.style.borderColor = 'var(--border)'), placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", required: true, "aria-required": "true" }), _jsx("button", { type: "button", onClick: () => setShowPw(v => !v), className: "absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors duration-150", style: { color: 'var(--text-faint)' }, onMouseEnter: e => (e.currentTarget.style.color = 'var(--text-muted)'), onMouseLeave: e => (e.currentTarget.style.color = 'var(--text-faint)'), "aria-label": showPw ? 'Hide password' : 'Show password', children: _jsx(EyeIcon, { open: showPw }) })] })] }), error && (_jsx("div", { className: "px-3 py-2 rounded border text-[9px] tracking-wide", style: {
                                    background: 'var(--danger-bg)',
                                    borderColor: 'var(--danger-border)',
                                    color: 'var(--danger)',
                                }, role: "alert", children: error })), _jsx("button", { type: "submit", disabled: isLoading || !username || !password, className: "w-full py-2.5 rounded text-[10px] tracking-[0.2em] uppercase font-bold\r\n                       transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed", style: {
                                    background: 'var(--accent-dim)',
                                    color: '#ffffff',
                                }, onMouseEnter: e => {
                                    if (!e.currentTarget.disabled)
                                        e.currentTarget.style.background = 'var(--accent)';
                                }, onMouseLeave: e => (e.currentTarget.style.background = 'var(--accent-dim)'), children: isLoading ? 'Authenticating…' : 'Sign In' })] }), _jsxs("p", { className: "text-center text-[8px] tracking-wider mt-5", style: { color: 'var(--text-ghost)' }, children: ["Default: ", _jsx("span", { style: { color: 'var(--text-faint)' }, children: "admin" }), ' / ', _jsx("span", { style: { color: 'var(--text-faint)' }, children: "admin123" })] })] })] }));
}
