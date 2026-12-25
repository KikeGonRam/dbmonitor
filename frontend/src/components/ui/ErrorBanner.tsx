export default function ErrorBanner({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="rounded border px-4 py-3 text-[9px]"
      style={{ borderColor: 'var(--danger-border)', background: 'var(--danger-bg)', color: 'var(--danger)' }}
    >
      {children}
    </div>
  )
}
