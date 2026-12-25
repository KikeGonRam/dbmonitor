import type { Request, Response } from 'express'
import { buildExport } from '../services/exportService'
import { fail } from '../utils/responses'
import { ExportSchema } from '../validators/export'

export function exportData(req: Request, res: Response) {
  const parsed = ExportSchema.safeParse(req.body)
  if (!parsed.success) return fail(res, 400, 'Invalid export request')

  const file = buildExport(parsed.data)
  res.setHeader('Content-Type', file.contentType)
  res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`)
  return res.send(file.body)
}
