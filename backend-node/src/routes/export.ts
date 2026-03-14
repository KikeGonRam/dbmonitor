import { Router, Response } from 'express'
import { z } from 'zod'
import { authenticate, AuthRequest } from '../middleware/authenticate'
import type { ExportRequest } from '../../../shared/types'
import {
  generateMockKpi, generateMockPerformance,
  generateMockSlowQueries, generateMockConnections,
  generateMockStorage, generateMockAlerts,
} from '../utils/mockData'

const router = Router()
router.use(authenticate)

const ExportSchema = z.object({
  format:   z.enum(['json', 'csv']),
  sections: z.array(z.enum(['overview','performance','slowQueries','connections','storage','alerts'])).min(1),
  engine:   z.enum(['mysql', 'mongodb']),
  range:    z.enum(['1h','6h','24h','7d','30d']),
})

// POST /api/export
router.post('/', (req: AuthRequest, res: Response) => {
  const parsed = ExportSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: 'Invalid export request', code: 400, timestamp: new Date().toISOString() })
  }

  const { format, sections, engine, range } = parsed.data as ExportRequest

  // Build payload for requested sections
  const payload: Record<string, unknown> = { exportedAt: new Date().toISOString(), engine }
  if (sections.includes('overview'))     payload.kpi          = generateMockKpi(engine)
  if (sections.includes('performance'))  payload.performance  = generateMockPerformance(engine, range)
  if (sections.includes('slowQueries'))  payload.slowQueries  = generateMockSlowQueries(engine)
  if (sections.includes('connections'))  payload.connections  = generateMockConnections(engine)
  if (sections.includes('storage'))      payload.storage      = generateMockStorage(engine)
  if (sections.includes('alerts'))       payload.alerts       = generateMockAlerts(engine)

  const ts = new Date().toISOString().replace(/[:.]/g, '-')

  if (format === 'json') {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Content-Disposition', `attachment; filename="dbmonitor-${engine}-${ts}.json"`)
    return res.send(JSON.stringify(payload, null, 2))
  }

  // CSV — flatten KPI row as simple example
  const kpi = payload.kpi as Record<string, unknown> | undefined
  const csvHeader = kpi ? Object.keys(kpi).join(',') : 'section'
  const csvRow    = kpi ? Object.values(kpi).map(v => JSON.stringify(v)).join(',') : ''
  const csv = `${csvHeader}\n${csvRow}`

  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', `attachment; filename="dbmonitor-${engine}-${ts}.csv"`)
  return res.send(csv)
})

export default router
