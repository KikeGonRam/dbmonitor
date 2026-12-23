import type { ReactNode } from 'react'
import Icon from './Icon'

interface EmptyStateProps {
  /** Icono del estado vacío. Usa `<Icon />` en lugar de emojis o caracteres. */
  icon?: ReactNode
  title: string
  message?: string
  action?: { label: string; onClick: () => void }
}

export default function EmptyState({ icon = <Icon name="target" size={32} />, title, message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <span className="text-3xl mb-3 opacity-30">{icon}</span>
      <p
        className="text-[10px] tracking-[0.2em] uppercase font-bold mb-1"
        style={{ color: 'var(--text-muted)' }}
      >
        {title}
      </p>
      {message && (
        <p className="text-[9px] tracking-wider max-w-xs" style={{ color: 'var(--text-ghost)' }}>
          {message}
        </p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 px-3 py-1.5 rounded text-[9px] tracking-widest uppercase font-bold border transition-colors duration-150"
          style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
          onMouseEnter={e => {
            ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)'
            ;(e.currentTarget as HTMLElement).style.color = 'var(--accent-bright)'
          }}
          onMouseLeave={e => {
            ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
            ;(e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'
          }}
        >
          {action.label}
        </button>
      )}
    </div>
  )
}
