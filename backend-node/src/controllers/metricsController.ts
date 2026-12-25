import type { Request, Response } from 'express'
import * as metrics from '../repositories/simulatedMetrics'
import { ok } from '../utils/responses'
import { parseEngine, parseRange } from '../validators/metrics'

export function kpi(req: Request, res: Response) {
  const engine = parseEngine(req.query.engine)
  return ok(res, metrics.generateMockKpi(engine), { engine })
}

export const performance = (req: Request, res: Response) =>
  ok(res, metrics.generateMockPerformance(parseEngine(req.query.engine), parseRange(req.query.range)))

export const slowQueries = (req: Request, res: Response) =>
  ok(res, metrics.generateMockSlowQueries(parseEngine(req.query.engine)))

export const connections = (req: Request, res: Response) =>
  ok(res, metrics.generateMockConnections(parseEngine(req.query.engine)))

export const storage = (req: Request, res: Response) =>
  ok(res, metrics.generateMockStorage(parseEngine(req.query.engine)))

export const alerts = (req: Request, res: Response) =>
  ok(res, metrics.generateMockAlerts(parseEngine(req.query.engine)))

export const mysqlDetail = (_req: Request, res: Response) =>
  ok(res, metrics.generateMockMysqlDetail(), { engine: 'mysql' })

export const mongoDetail = (_req: Request, res: Response) =>
  ok(res, metrics.generateMockMongoDetail(), { engine: 'mongodb' })
