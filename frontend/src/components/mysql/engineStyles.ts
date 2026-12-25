import type { MySqlStorageEngine } from '@shared/types'

export const ENGINE_STYLE: Record<MySqlStorageEngine, string> = {
  InnoDB:  'bg-[#0a1628] text-[#60a5fa] border-[#1a3d6b]',
  MyISAM:  'bg-[#1a0a28] text-[#a78bfa] border-[#3d1a5c]',
  MEMORY:  'bg-[#0a1a10] text-[#34d399] border-[#1a4028]',
  CSV:     'bg-[#1a1a0a] text-[#fbbf24] border-[#3d3a00]',
  ARCHIVE: 'bg-[#0f0f0f] text-[#6b7280] border-[#1f1f1f]',
}

export const ENGINE_COLOR: Record<MySqlStorageEngine, string> = {
  InnoDB: '#3b82f6', MyISAM: '#8b5cf6', MEMORY: '#10b981', CSV: '#f59e0b', ARCHIVE: '#6b7280',
}
