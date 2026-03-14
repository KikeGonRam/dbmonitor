import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { DbEngineProvider } from '@/context/DbEngineContext';
import { AlertProvider } from '@/context/AlertContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import Layout from '@/components/layout/Layout';
import LoginPage from '@/pages/LoginPage';
// ── Guard de rutas ────────────────────────────────────────────────────────
function ProtectedApp() {
    const { isAuth } = useAuth();
    if (!isAuth)
        return _jsx(Navigate, { to: "/login", replace: true });
    return _jsx(Layout, {});
}
export default function App() {
    return (_jsx(AuthProvider, { children: _jsx(DbEngineProvider, { children: _jsx(AlertProvider, { children: _jsx(ThemeProvider, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(LoginPage, {}) }), _jsx(Route, { path: "/*", element: _jsx(ProtectedApp, {}) })] }) }) }) }) }));
}
