import type { TimeRange } from '@shared/types'

// ── Format numbers ─────────────────────────────────────────────────────────
export function formatBytes(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`
  if (mb >= 1)    return `${mb.toFixed(1)} MB`
  return `${(mb * 1024).toFixed(0)} KB`
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}

export function formatDuration(ms: number): string {
  if (ms >= 60_000) return `${(ms / 60_000).toFixed(1)}m`
  if (ms >= 1_000)  return `${(ms / 1_000).toFixed(2)}s`
  return `${ms}ms`
}

export function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86_400)
  const h = Math.floor((seconds % 86_400) / 3_600)
  const m = Math.floor((seconds % 3_600) / 60)
  if (d > 0) return `${d}d ${h}h`
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

// ── Time range ─────────────────────────────────────────────────────────────
export function timeRangeToMs(range: TimeRange): number {
  const map: Record<TimeRange, number> = {
    '1h':  3_600_000,
    '6h':  21_600_000,
    '24h': 86_400_000,
    '7d':  604_800_000,
    '30d': 2_592_000_000,
  }
  return map[range]
}

export function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleTimeString('es-MX', {
    hour:   '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

// ── Export helpers ─────────────────────────────────────────────────────────
export function generateCSV<T extends Record<string, unknown>>(
  rows: T[],
  columns: (keyof T)[]
): string {
  const header = columns.join(',')
  const body   = rows
    .map(r => columns.map(c => JSON.stringify(r[c] ?? '')).join(','))
    .join('\n')
  return `${header}\n${body}`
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

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

export function severityLevel(
  val: number, warn: number, crit: number
): 'ok' | 'warning' | 'danger' {
  if (val >= crit) return 'danger'
  if (val >= warn) return 'warning'
  return 'ok'
}

// ── Class merging ──────────────────────────────────────────────────────────
export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ')
}
