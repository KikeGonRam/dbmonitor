import type {
  DbEngine, TimeRange,
  KpiMetrics, PerformanceDataPoint, PerformanceResponse,
  SlowQuery, SlowQueriesResponse,
  DbConnection, ConnectionsResponse,
  DatabaseStorage, StorageResponse,
  Alert, AlertsResponse,
  MySqlDetailResponse, MySqlDatabase, MySqlStorageEngine,
  MongoDetailResponse, MongoDatabase,
} from '../../../shared/types'

// ── Helpers ────────────────────────────────────────────────────────────────
const rand  = (min: number, max: number) => Math.random() * (max - min) + min
const randI = (min: number, max: number) => Math.floor(rand(min, max))
const pick  = <T>(arr: T[]): T => arr[randI(0, arr.length)]
const uuid  = () => Math.random().toString(36).slice(2, 10)
const now   = () => new Date().toISOString()

// ── KPI ────────────────────────────────────────────────────────────────────
export function generateMockKpi(engine: DbEngine): KpiMetrics {
  return {
    totalConnections: randI(40, 200),
    activeQueries:    randI(0, 25),
    slowQueries:      randI(0, 15),
    storageUsedGb:    parseFloat(rand(10, 120).toFixed(2)),
    uptimeSeconds:    randI(86400, 2592000),
    engine,
    timestamp:        now(),
  }
}

// ── Performance ────────────────────────────────────────────────────────────
const RANGE_POINTS: Record<TimeRange, number> = {
  '1h': 12, '6h': 24, '24h': 48, '7d': 84, '30d': 120,
}

export function generateMockPerformance(engine: DbEngine, range: TimeRange): PerformanceResponse {
  const points = RANGE_POINTS[range]
  const intervalMs = { '1h': 300000, '6h': 900000, '24h': 1800000, '7d': 7200000, '30d': 21600000 }[range]
  const data: PerformanceDataPoint[] = Array.from({ length: points }, (_, i) => ({
    timestamp:     new Date(Date.now() - (points - i) * intervalMs).toISOString(),
    cpuPercent:    parseFloat(rand(10, 85).toFixed(1)),
    memoryPercent: parseFloat(rand(30, 90).toFixed(1)),
    diskReadMbps:  parseFloat(rand(0, 500).toFixed(1)),
    diskWriteMbps: parseFloat(rand(0, 300).toFixed(1)),
    iops:          randI(100, 5000),
  }))
  return { engine, range, data }
}

// ── Slow Queries ───────────────────────────────────────────────────────────
const MYSQL_QUERIES = [
  'SELECT * FROM orders o JOIN users u ON o.user_id = u.id WHERE o.status = "pending"',
  'UPDATE products SET stock = stock - 1 WHERE id IN (SELECT product_id FROM cart_items)',
  'SELECT COUNT(*), AVG(price) FROM products GROUP BY category_id HAVING COUNT(*) > 100',
  'DELETE FROM sessions WHERE created_at < NOW() - INTERVAL 30 DAY',
]
const MONGO_QUERIES = [
  'db.orders.aggregate([{$match:{status:"pending"}},{$lookup:{from:"users",localField:"userId",foreignField:"_id",as:"user"}}])',
  'db.products.find({price:{$gte:100,$lte:500},category:{$in:["electronics","books"]}}).sort({createdAt:-1})',
  'db.analytics.updateMany({date:{$lt:new Date("2024-01-01")}},{$set:{archived:true}})',
]

export function generateMockSlowQueries(engine: DbEngine): SlowQueriesResponse {
  const queries = engine === 'mysql' ? MYSQL_QUERIES : MONGO_QUERIES
  const count   = randI(3, 10)
  const items: SlowQuery[] = Array.from({ length: count }, (_, i) => ({
    id:         `sq-${uuid()}`,
    query:      queries[i % queries.length],
    database:   pick(engine === 'mysql' ? ['shop_db', 'analytics', 'users'] : ['orders', 'catalog', 'metrics']),
    durationMs: randI(1500, 30000),
    executedAt: new Date(Date.now() - randI(0, 3600000)).toISOString(),
    user:       pick(['app_user', 'admin', 'readonly', 'etl_job']),
    status:     pick(['active', 'completed', 'completed', 'completed']),
  }))
  return { engine, queries: items, total: items.length }
}

// ── Connections ────────────────────────────────────────────────────────────
export function generateMockConnections(engine: DbEngine): ConnectionsResponse {
  const count = randI(8, 50)
  const connections: DbConnection[] = Array.from({ length: count }, () => ({
    id:          uuid(),
    user:        pick(['app_user', 'admin', 'readonly', 'etl_job', 'monitor']),
    host:        `192.168.1.${randI(10, 250)}`,
    database:    pick(engine === 'mysql' ? ['shop_db','analytics','users'] : ['orders','catalog','metrics']),
    status:      pick(['active', 'sleeping', 'sleeping', 'waiting']),
    timeSeconds: randI(0, 7200),
    command:     pick(['Query', 'Sleep', 'Sleep', 'Connect', 'Execute']),
  }))
  return { engine, connections, maxConnections: 200, activeCount: connections.filter(c => c.status === 'active').length }
}

// ── Storage ────────────────────────────────────────────────────────────────
export function generateMockStorage(engine: DbEngine): StorageResponse {
  const dbNames = engine === 'mysql'
    ? ['shop_db', 'analytics', 'users', 'logs', 'sessions']
    : ['orders', 'catalog', 'metrics', 'users', 'audit']
  const databases: DatabaseStorage[] = dbNames.map(name => ({
    name,
    sizeMb:      parseFloat(rand(100, 15000).toFixed(1)),
    tables:      engine === 'mysql' ? randI(5, 80)  : undefined,
    collections: engine === 'mongodb' ? randI(3, 30) : undefined,
    engine,
  }))
  const totalUsedGb = parseFloat((databases.reduce((s, d) => s + d.sizeMb, 0) / 1024).toFixed(2))
  return { engine, databases, totalUsedGb, totalCapacityGb: 500 }
}

// ── Alerts ────────────────────────────────────────────────────────────────
export function generateMockAlerts(engine: DbEngine): AlertsResponse {
  const alerts: Alert[] = [
    {
      id: `alt-${uuid()}`, title: 'High CPU Usage', severity: 'warning', status: 'active',
      message: 'CPU usage exceeded 80% for more than 5 minutes',
      engine, metric: 'cpu_percent', value: randI(80, 95), threshold: 80,
      createdAt: now(), updatedAt: now(),
    },
    {
      id: `alt-${uuid()}`, title: 'Slow Query Spike', severity: 'critical', status: 'active',
      message: 'More than 10 slow queries detected in the last minute',
      engine, metric: 'slow_queries', value: randI(10, 20), threshold: 10,
      createdAt: now(), updatedAt: now(),
    },
    {
      id: `alt-${uuid()}`, title: 'Storage Above 80%', severity: 'warning', status: 'acknowledged',
      message: 'Disk usage is above 80% of total capacity',
      engine, metric: 'storage_percent', value: randI(80, 90), threshold: 80,
      createdAt: new Date(Date.now() - 3600000).toISOString(), updatedAt: now(),
    },
  ]
  return {
    alerts,
    criticalCount: alerts.filter(a => a.severity === 'critical' && a.status === 'active').length,
    warningCount:  alerts.filter(a => a.severity === 'warning'  && a.status === 'active').length,
    total: alerts.length,
  }
}

// ── MySQL Detail ───────────────────────────────────────────────────────────
export function generateMockMysqlDetail(): MySqlDetailResponse {
  const dbNames  = ['shop_db', 'analytics', 'users_db', 'logs']
  const engines: MySqlStorageEngine[]  = ['InnoDB', 'InnoDB', 'InnoDB', 'MEMORY', 'MyISAM']
  const databases: MySqlDatabase[] = dbNames.map(name => ({
    name,
    sizeMb:    parseFloat(rand(200, 8000).toFixed(1)),
    charset:   'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    tables: Array.from({ length: randI(5, 20) }, (_, i) => ({
      name:       `table_${i + 1}`,
      rows:       randI(100, 1_000_000),
      dataSizeMb: parseFloat(rand(1, 500).toFixed(1)),
      indexSizeMb:parseFloat(rand(0.5, 100).toFixed(1)),
      engine:     pick(engines),
      collation:  'utf8mb4_unicode_ci',
      createdAt:  new Date(Date.now() - randI(0, 31536000000)).toISOString(),
    })),
  }))
  return {
    databases,
    version:        '8.0.35',
    uptime:         randI(86400, 2592000),
    totalDatabases: databases.length,
    totalTables:    databases.reduce((s, d) => s + d.tables.length, 0),
  }
}

// ── MongoDB Detail ─────────────────────────────────────────────────────────
export function generateMockMongoDetail(): MongoDetailResponse {
  const dbNames   = ['orders', 'catalog', 'metrics', 'users']
  const databases: MongoDatabase[] = dbNames.map(name => ({
    name,
    sizeMb:          parseFloat(rand(100, 5000).toFixed(1)),
    collectionCount: randI(3, 15),
    collections: Array.from({ length: randI(3, 12) }, (_, i) => ({
      name:             `collection_${i + 1}`,
      documentCount:    randI(1000, 5_000_000),
      avgDocSizeBytes:  randI(200, 5000),
      totalSizeMb:      parseFloat(rand(10, 2000).toFixed(1)),
      indexes:          randI(1, 8),
      capped:           Math.random() < 0.1,
    })),
  }))
  return {
    databases,
    version:          '7.0.12',
    uptime:           randI(86400, 2592000),
    totalDatabases:   databases.length,
    totalCollections: databases.reduce((s, d) => s + d.collections.length, 0),
  }
}
