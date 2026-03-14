import { Router, Response } from 'express'
import { authenticate, AuthRequest } from '../middleware/authenticate'
import type {
  KpiMetrics, PerformanceResponse, SlowQueriesResponse,
  ConnectionsResponse, StorageResponse, AlertsResponse,
  DbEngine, TimeRange,
} from '../../../shared/types'
import { generateMockKpi, generateMockPerformance,
         generateMockSlowQueries, generateMockConnections,
         generateMockStorage, generateMockAlerts } from '../utils/mockData'

const router = Router()
router.use(authenticate)

const getEngine  = (q: unknown): DbEngine  => (q === 'mongodb' ? 'mongodb' : 'mysql')
const getRange   = (q: unknown): TimeRange =>
  (['1h','6h','24h','7d','30d'].includes(q as string) ? q as TimeRange : '1h')

// GET /api/metrics/kpi
router.get('/kpi', (req: AuthRequest, res: Response) => {
  const engine = getEngine(req.query.engine)
  const data: KpiMetrics = generateMockKpi(engine)
  res.json({ success: true, data, timestamp: new Date().toISOString(), engine })
})

// GET /api/metrics/performance
router.get('/performance', (req: AuthRequest, res: Response) => {
  const engine = getEngine(req.query.engine)
  const range  = getRange(req.query.range)
  const data: PerformanceResponse = generateMockPerformance(engine, range)
  res.json({ success: true, data, timestamp: new Date().toISOString() })
})

// GET /api/metrics/slow-queries
router.get('/slow-queries', (req: AuthRequest, res: Response) => {
  const engine = getEngine(req.query.engine)
  const data: SlowQueriesResponse = generateMockSlowQueries(engine)
  res.json({ success: true, data, timestamp: new Date().toISOString() })
})

// GET /api/metrics/connections
router.get('/connections', (req: AuthRequest, res: Response) => {
  const engine = getEngine(req.query.engine)
  const data: ConnectionsResponse = generateMockConnections(engine)
  res.json({ success: true, data, timestamp: new Date().toISOString() })
})

// GET /api/metrics/storage
router.get('/storage', (req: AuthRequest, res: Response) => {
  const engine = getEngine(req.query.engine)
  const data: StorageResponse = generateMockStorage(engine)
  res.json({ success: true, data, timestamp: new Date().toISOString() })
})

// GET /api/metrics/alerts
router.get('/alerts', (req: AuthRequest, res: Response) => {
  const engine = getEngine(req.query.engine)
  const data: AlertsResponse = generateMockAlerts(engine)
  res.json({ success: true, data, timestamp: new Date().toISOString() })
})

export default router
