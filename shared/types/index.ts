// ─────────────────────────────────────────────────────────────────────────────
// shared/types/index.ts
// Tipos compartidos entre frontend y backend-node
// ─────────────────────────────────────────────────────────────────────────────

// ── Auth ──────────────────────────────────────────────────────────────────────
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'viewer';
}

// ── DB Engine ─────────────────────────────────────────────────────────────────
export type DbEngine = 'mysql' | 'mongodb';

export type TimeRange = '1h' | '6h' | '24h' | '7d' | '30d';

// ── KPI Metrics ───────────────────────────────────────────────────────────────
export interface KpiMetrics {
  totalConnections: number;
  activeQueries: number;
  slowQueries: number;
  storageUsedGb: number;
  uptimeSeconds: number;
  engine: DbEngine;
  timestamp: string;
}

// ── Performance ───────────────────────────────────────────────────────────────
export interface PerformanceDataPoint {
  timestamp: string;
  cpuPercent: number;
  memoryPercent: number;
  diskReadMbps: number;
  diskWriteMbps: number;
  iops: number;
}

export interface PerformanceResponse {
  engine: DbEngine;
  range: TimeRange;
  data: PerformanceDataPoint[];
}

// ── Slow Queries ──────────────────────────────────────────────────────────────
export interface SlowQuery {
  id: string;
  query: string;
  database: string;
  durationMs: number;
  executedAt: string;
  user: string;
  status: 'active' | 'killed' | 'completed';
}

export interface SlowQueriesResponse {
  engine: DbEngine;
  queries: SlowQuery[];
  total: number;
}

// ── Connections ───────────────────────────────────────────────────────────────
export interface DbConnection {
  id: string;
  user: string;
  host: string;
  database: string;
  status: 'active' | 'sleeping' | 'waiting';
  timeSeconds: number;
  command: string;
}

export interface ConnectionsResponse {
  engine: DbEngine;
  connections: DbConnection[];
  maxConnections: number;
  activeCount: number;
}

// ── Storage ───────────────────────────────────────────────────────────────────
export interface DatabaseStorage {
  name: string;
  sizeMb: number;
  tables?: number;
  collections?: number;
  engine: DbEngine;
}

export interface StorageResponse {
  engine: DbEngine;
  databases: DatabaseStorage[];
  totalUsedGb: number;
  totalCapacityGb: number;
}

// ── Alerts ────────────────────────────────────────────────────────────────────
export type AlertSeverity = 'critical' | 'warning' | 'info';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved';

export interface Alert {
  id: string;
  title: string;
  message: string;
  severity: AlertSeverity;
  status: AlertStatus;
  engine: DbEngine;
  metric: string;
  value: number;
  threshold: number;
  createdAt: string;
  updatedAt: string;
}

export interface AlertsResponse {
  alerts: Alert[];
  criticalCount: number;
  warningCount: number;
  total: number;
}

// ── MySQL Drill-Down ──────────────────────────────────────────────────────────
export type MySqlStorageEngine = 'InnoDB' | 'MyISAM' | 'MEMORY' | 'CSV' | 'ARCHIVE';

export interface MySqlTable {
  name: string;
  rows: number;
  dataSizeMb: number;
  indexSizeMb: number;
  engine: MySqlStorageEngine;
  collation: string;
  createdAt: string;
}

export interface MySqlDatabase {
  name: string;
  sizeMb: number;
  tables: MySqlTable[];
  charset: string;
  collation: string;
}

export interface MySqlDetailResponse {
  databases: MySqlDatabase[];
  version: string;
  uptime: number;
  totalDatabases: number;
  totalTables: number;
}

// ── MongoDB Drill-Down ────────────────────────────────────────────────────────
export interface MongoCollection {
  name: string;
  documentCount: number;
  avgDocSizeBytes: number;
  totalSizeMb: number;
  indexes: number;
  capped: boolean;
}

export interface MongoDatabase {
  name: string;
  sizeMb: number;
  collections: MongoCollection[];
  collectionCount: number;
}

export interface MongoDetailResponse {
  databases: MongoDatabase[];
  version: string;
  uptime: number;
  totalDatabases: number;
  totalCollections: number;
}

// ── Export ────────────────────────────────────────────────────────────────────
export type ExportFormat = 'json' | 'csv';
export type ExportSection =
  | 'overview'
  | 'performance'
  | 'slowQueries'
  | 'connections'
  | 'storage'
  | 'alerts';

export interface ExportRequest {
  format: ExportFormat;
  sections: ExportSection[];
  engine: DbEngine;
  range: TimeRange;
}

// ── API Generic ───────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
  engine?: DbEngine;
}

export interface ApiError {
  success: false;
  error: string;
  code: number;
  timestamp: string;
}
