import Icon from '@/components/ui/Icon'

const MONO = { fontFamily: "'JetBrains Mono', monospace" }

interface SkeletonProps {
  titleClass: string
  pillClass: string
  /** Bloque ancho entre la cabecera y la lista. */
  banner?: boolean
  /** Alturas de los bloques del contenido. */
  blocks: string[]
}

export function DetailSkeleton({ titleClass, pillClass, banner = false, blocks }: SkeletonProps) {
  return (
    <div className="space-y-5 animate-pulse" style={MONO}>
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <div className={`${titleClass} h-4 rounded bg-[#1e2940]`} />
          <div className="w-40 h-3 rounded bg-[#1e2940]" />
        </div>
        <div className="flex gap-2">
          <div className={`${pillClass} h-10 rounded bg-[#1e2940]`} />
          <div className={`${pillClass} h-10 rounded bg-[#1e2940]`} />
        </div>
      </div>
      {banner && <div className="h-28 rounded bg-[#0d1424]" />}
      <div className="flex gap-4">
        <div className="w-44 shrink-0 space-y-1.5">
          {[...Array(4)].map((_, i) => <div key={i} className="h-14 rounded bg-[#0d1424]" />)}
        </div>
        <div className="flex-1 space-y-3">
          {blocks.map(height => <div key={height} className={`${height} rounded bg-[#0d1424]`} />)}
        </div>
      </div>
    </div>
  )
}

export function DetailUnavailable({ engine }: { engine: string }) {
  return (
    <div className="py-16 text-center text-[9px] tracking-wider text-[#2d4060]" style={MONO}>
      Could not load {engine} data · check backend connection
    </div>
  )
}

export function SelectDatabaseHint() {
  return (
    <div className="py-20 text-center text-[9px] tracking-wider text-[#2d4060]">
      <Icon name="arrow-left" size={12} /> Select a database
    </div>
  )
}
