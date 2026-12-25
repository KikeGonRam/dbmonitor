import { cn } from '@/utils/helpers'
import type { MySqlStorageEngine } from '@shared/types'
import { ENGINE_STYLE } from './engineStyles'

export default function EngineBadge({ engine }: { engine: MySqlStorageEngine }) {
  return (
    <span className={cn(
      'text-[8px] tracking-widest uppercase font-bold px-1.5 py-0.5 rounded border whitespace-nowrap',
      ENGINE_STYLE[engine]
    )}>
      {engine}
    </span>
  )
}
