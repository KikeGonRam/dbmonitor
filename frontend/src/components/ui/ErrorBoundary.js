import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Component } from 'react';
export class ErrorBoundary extends Component {
    constructor() {
        super(...arguments);
        this.state = { hasError: false, error: null };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }
    componentDidCatch(error, info) {
        console.error('[DBMonitor ErrorBoundary]', error, info.componentStack);
    }
    render() {
        if (this.state.hasError) {
            if (this.props.fallback)
                return this.props.fallback;
            return (_jsxs("div", { className: "rounded border p-6 text-center", style: { borderColor: 'var(--danger-border)', background: 'var(--danger-bg)' }, children: [_jsx("p", { className: "text-[10px] tracking-widest uppercase font-bold mb-1", style: { color: 'var(--danger)' }, children: "Component Error" }), _jsx("p", { className: "text-[9px] font-mono", style: { color: 'var(--text-muted)' }, children: this.state.error?.message ?? 'Unknown error' }), _jsx("button", { className: "mt-3 px-3 py-1 rounded text-[9px] tracking-widest uppercase border transition-colors duration-150", style: { borderColor: 'var(--danger-border)', color: 'var(--danger)' }, onClick: () => this.setState({ hasError: false, error: null }), children: "Retry" })] }));
        }
        return this.props.children;
    }
}
export function WithErrorBoundary({ children, fallback, }) {
    return _jsx(ErrorBoundary, { fallback: fallback, children: children });
}
