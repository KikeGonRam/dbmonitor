import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
export default function ProtectedRoute({ children }) {
    const { isAuth, isLoading } = useAuth();
    // Mientras carga el token desde localStorage no redirigir
    if (isLoading) {
        return (_jsx("div", { className: "min-h-screen flex items-center justify-center", style: { background: 'var(--bg-base)', fontFamily: "'JetBrains Mono', monospace" }, children: _jsxs("div", { className: "text-center space-y-2", children: [_jsx("div", { className: "w-6 h-6 rounded-full border-2 border-t-transparent animate-spin mx-auto", style: { borderColor: 'var(--accent)' } }), _jsx("p", { className: "text-[8px] tracking-[0.2em] uppercase", style: { color: 'var(--text-ghost)' }, children: "Loading\u2026" })] }) }));
    }
    return isAuth ? _jsx(_Fragment, { children: children }) : _jsx(Navigate, { to: "/login", replace: true });
}
