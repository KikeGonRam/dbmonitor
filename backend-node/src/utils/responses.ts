import type { Response } from 'express'

const now = () => new Date().toISOString()

/** Respuesta correcta con el sobre `{ success, data, timestamp }` de toda la API. */
export function ok<T>(res: Response, data: T, extra: Record<string, unknown> = {}) {
  return res.json({ success: true, data, timestamp: now(), ...extra })
}

/** Error con el mismo sobre; `code` repite el estado HTTP para el frontend. */
export function fail(res: Response, code: number, error: string) {
  return res.status(code).json({ success: false, error, code, timestamp: now() })
}
