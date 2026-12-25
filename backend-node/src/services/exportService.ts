import type { ExportRequest } from '../../../shared/types'
import {
  generateMockAlerts,
  generateMockConnections,
  generateMockKpi,
  generateMockPerformance,
  generateMockSlowQueries,
  generateMockStorage,
} from '../repositories/simulatedMetrics'

export interface ExportFile {
  contentType: string
  filename: string
  body: string
}

function collect({ sections, engine, range }: ExportRequest): Record<string, unknown> {
  const payload: Record<string, unknown> = { exportedAt: new Date().toISOString(), engine }
  if (sections.includes('overview')) payload.kpi = generateMockKpi(engine)
  if (sections.includes('performance')) payload.performance = generateMockPerformance(engine, range)
  if (sections.includes('slowQueries')) payload.slowQueries = generateMockSlowQueries(engine)
  if (sections.includes('connections')) payload.connections = generateMockConnections(engine)
  if (sections.includes('storage')) payload.storage = generateMockStorage(engine)
  if (sections.includes('alerts')) payload.alerts = generateMockAlerts(engine)
  return payload
}

/** El CSV solo incluye los KPI: el resto de secciones no son tablas planas. */
function toCsv(payload: Record<string, unknown>): string {
  const kpi = payload.kpi as Record<string, unknown> | undefined
  if (!kpi) return 'section\n'
  return `${Object.keys(kpi).join(',')}\n${Object.values(kpi).map(v => JSON.stringify(v)).join(',')}`
}

export function buildExport(request: ExportRequest): ExportFile {
  const payload = collect(request)
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const isJson = request.format === 'json'
  return {
    contentType: isJson ? 'application/json' : 'text/csv',
    filename: `dbmonitor-${request.engine}-${stamp}.${request.format}`,
    body: isJson ? JSON.stringify(payload, null, 2) : toCsv(payload),
  }
}
