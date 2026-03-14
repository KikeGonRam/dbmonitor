import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import DashboardOverview from '@/pages/DashboardOverview';
import SlowQueriesPage from '@/pages/SlowQueriesPage';
import ConnectionsPage from '@/pages/ConnectionsPage';
import StoragePage from '@/pages/StoragePage';
import AlertsPage from '@/pages/AlertsPage';
import MySQLPage from '@/pages/MySQLPage';
import MongoPage from '@/pages/MongoPage';
export default function Layout() {
    const isMobile = useIsMobile();
    const [collapsed, setCollapsed] = useState(false);
    useEffect(() => {
        if (isMobile)
            setCollapsed(true);
    }, [isMobile]);
    return (_jsxs("div", { className: "flex h-screen overflow-hidden", style: {
            background: 'var(--bg-base)',
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        }, children: [isMobile && !collapsed && (_jsx("div", { className: "fixed inset-0 z-20 bg-black/60 backdrop-blur-sm", onClick: () => setCollapsed(true), "aria-hidden": "true" })), _jsx("div", { className: isMobile ? 'fixed inset-y-0 left-0 z-30' : 'relative', children: _jsx(Sidebar, { collapsed: collapsed, onToggle: () => setCollapsed(c => !c), onNavClick: () => {
                        if (isMobile)
                            setCollapsed(true);
                    } }) }), _jsxs("div", { className: "flex flex-col flex-1 min-w-0 overflow-hidden", style: { marginLeft: isMobile ? 0 : undefined }, children: [_jsx(Topbar, { onMenuClick: () => setCollapsed(c => !c), showMenuBtn: isMobile }), _jsx("main", { className: "flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-5", style: { background: 'var(--bg-base)' }, children: _jsx(ErrorBoundary, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(DashboardOverview, {}) }), _jsx(Route, { path: "/queries", element: _jsx(SlowQueriesPage, {}) }), _jsx(Route, { path: "/connections", element: _jsx(ConnectionsPage, {}) }), _jsx(Route, { path: "/storage", element: _jsx(StoragePage, {}) }), _jsx(Route, { path: "/alerts", element: _jsx(AlertsPage, {}) }), _jsx(Route, { path: "/mysql", element: _jsx(MySQLPage, {}) }), _jsx(Route, { path: "/mongodb", element: _jsx(MongoPage, {}) })] }) }) })] })] }));
}
