import Icon from '@/components/ui/Icon'
import { formatUptime } from '@/utils/helpers'

interface Props {
  title: string
  version: string
  uptime: number
  accentClass: string
  totals: Array<{ label: string; value: number }>
}

/** Nombre del motor, versión, tiempo encendido y totales. */
export default function DetailHeader({ title, version, uptime, accentClass, totals }: Props) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-0.5">
        <div className="flex items-center gap-2">
          <span className={`text-[11px] tracking-[0.2em] ${accentClass} uppercase font-bold`}>{title}</span>
          <span className="text-[8px] tracking-wider text-[#2d4060] px-1.5 py-0.5 rounded border border-[#1e2940]">
            v{version}
          </span>
          <span className="text-[8px] tracking-wider text-[#10b981] px-1.5 py-0.5 rounded border border-[#0a2d1e] bg-[#040e0a]">
            <Icon name="dot" size={8} /> online
          </span>
        </div>
        <p className="text-[8px] tracking-wider text-[#2d4060]">uptime: {formatUptime(uptime)}</p>
      </div>
      <div className="flex gap-2 shrink-0">
        {totals.map(({ label, value }) => (
          <div key={label} className="text-right px-3 py-1.5 rounded border border-[#1e2940] bg-[#0a0e17]">
            <div className={`text-[14px] font-bold tracking-tight ${accentClass}`}>{value}</div>
            <div className="text-[7px] tracking-[0.15em] text-[#3b5280] uppercase">{label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
