import { Component, ReactNode, ErrorInfo } from 'react'

interface Props { children: ReactNode; fallback?: ReactNode }
interface State { hasError: boolean; error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[DBMonitor ErrorBoundary]', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback
      return (
        <div
          className="rounded border p-6 text-center"
          style={{ borderColor: 'var(--danger-border)', background: 'var(--danger-bg)' }}
        >
          <p
            className="text-[10px] tracking-widest uppercase font-bold mb-1"
            style={{ color: 'var(--danger)' }}
          >
            Component Error
          </p>
          <p className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>
            {this.state.error?.message ?? 'Unknown error'}
          </p>
          <button
            className="mt-3 px-3 py-1 rounded text-[9px] tracking-widest uppercase border transition-colors duration-150"
            style={{ borderColor: 'var(--danger-border)', color: 'var(--danger)' }}
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Retry
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

export function WithErrorBoundary({
  children,
  fallback,
}: {
  children: ReactNode
  fallback?: ReactNode
}) {
  return <ErrorBoundary fallback={fallback}>{children}</ErrorBoundary>
}
