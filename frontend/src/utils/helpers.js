// ── Format numbers ─────────────────────────────────────────────────────────
export function formatBytes(mb) {
    if (mb >= 1024)
        return `${(mb / 1024).toFixed(2)} GB`;
    if (mb >= 1)
        return `${mb.toFixed(1)} MB`;
    return `${(mb * 1024).toFixed(0)} KB`;
}
export function formatNumber(n) {
    if (n >= 1000000)
        return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000)
        return `${(n / 1000).toFixed(1)}K`;
    return n.toString();
}
export function formatDuration(ms) {
    if (ms >= 60000)
        return `${(ms / 60000).toFixed(1)}m`;
    if (ms >= 1000)
        return `${(ms / 1000).toFixed(2)}s`;
    return `${ms}ms`;
}
export function formatUptime(seconds) {
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (d > 0)
        return `${d}d ${h}h`;
    if (h > 0)
        return `${h}h ${m}m`;
    return `${m}m`;
}
// ── Time range ─────────────────────────────────────────────────────────────
export function timeRangeToMs(range) {
    const map = {
        '1h': 3600000,
        '6h': 21600000,
        '24h': 86400000,
        '7d': 604800000,
        '30d': 2592000000,
    };
    return map[range];
}
export function formatTimestamp(iso) {
    return new Date(iso).toLocaleTimeString('es-MX', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
}
// ── Export helpers ─────────────────────────────────────────────────────────
export function generateCSV(rows, columns) {
    const header = columns.join(',');
    const body = rows
        .map(r => columns.map(c => JSON.stringify(r[c] ?? '')).join(','))
        .join('\n');
    return `${header}\n${body}`;
}
export function downloadBlob(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: filename });
    a.click();
    URL.revokeObjectURL(url);
}
// ── Extra formatters ──────────────────────────────────────────────────────
export function formatMs(ms) {
    return ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${ms}ms`;
}
export function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
}
export function severityLevel(val, warn, crit) {
    if (val >= crit)
        return 'danger';
    if (val >= warn)
        return 'warning';
    return 'ok';
}
// ── Class merging ──────────────────────────────────────────────────────────
export function cn(...classes) {
    return classes.filter(Boolean).join(' ');
}
