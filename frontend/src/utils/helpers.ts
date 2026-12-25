// ── Format numbers ─────────────────────────────────────────────────────────
export function formatBytes(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`
  if (mb >= 1)    return `${mb.toFixed(1)} MB`
  return `${(mb * 1024).toFixed(0)} KB`
}

/** Tamaño en MB o GB, sin bajar a KB, para las tablas de detalle. */
export function formatMb(mb: number, gbDecimals = 2): string {
  return mb >= 1024 ? `${(mb / 1024).toFixed(gbDecimals)} GB` : `${mb.toFixed(1)} MB`
}

/** Tamaño de un documento; la entrada está en bytes. */
export function formatDocSize(bytes: number): string {
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(2)} MB`
  if (bytes >= 1_024)     return `${(bytes / 1_024).toFixed(1)} KB`
  return `${bytes} B`
}

/** Tiempo de una conexión en horas, minutos y segundos. */
export function formatSeconds(s: number): string {
  if (s >= 3600) return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`
  if (s >= 60)   return `${Math.floor(s / 60)}m ${s % 60}s`
  return `${s}s`
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}

export function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86_400)
  const h = Math.floor((seconds % 86_400) / 3_600)
  const m = Math.floor((seconds % 3_600) / 60)
  if (d > 0) return `${d}d ${h}h`
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

export function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleTimeString('es-MX', {
    hour:   '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url  = URL.createObjectURL(blob)
  const a    = Object.assign(document.createElement('a'), { href: url, download: filename })
  a.click()
  URL.revokeObjectURL(url)
}

// ── Extra formatters ──────────────────────────────────────────────────────
export function formatMs(ms: number): string {
  return ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${ms}ms`
}

// ── Class merging ──────────────────────────────────────────────────────────
export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ')
}
