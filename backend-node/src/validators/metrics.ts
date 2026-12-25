import type { DbEngine, TimeRange } from '../../../shared/types'

const RANGES = ['1h', '6h', '24h', '7d', '30d']

/** Un motor o rango desconocido usa el valor por defecto en vez de fallar. */
export const parseEngine = (value: unknown): DbEngine => (value === 'mongodb' ? 'mongodb' : 'mysql')
export const parseRange = (value: unknown): TimeRange =>
  RANGES.includes(value as string) ? (value as TimeRange) : '1h'
