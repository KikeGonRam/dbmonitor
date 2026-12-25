import { formatDocSize } from '@/utils/helpers'

/** Tamaño medio de documento frente al mayor de la base. */
export default function DocSizeBar({ bytes, maxBytes }: { bytes: number; maxBytes: number }) {
  const pct   = maxBytes > 0 ? Math.min((bytes / maxBytes) * 100, 100) : 0
  const color = bytes > 102_400 ? '#ef4444' : bytes > 10_240 ? '#f59e0b' : '#3b82f6'
  return (
    <div className="flex items-center gap-2">
      <div className="w-14 h-1 rounded bg-[#0d1424] overflow-hidden shrink-0">
        <div className="h-full rounded" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-[9px] tracking-wider font-bold" style={{ color }}>
        {formatDocSize(bytes)}
      </span>
    </div>
  )
}
