import axios from 'axios'
import type {
  KpiMetrics, PerformanceDataPoint,
  DbConnection, DatabaseStorage,
  SlowQuery, Alert,
  MySqlDetailResponse, MongoDetailResponse,
} from '@shared/types'

export const api = axios.create({
  baseURL: '/api',
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT on every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('dbm_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Global 401 handler
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('dbm_token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Helpers to unwrap { success, data } envelope ──────────────────────────
type Envelope<T> = { success: boolean; data: T; timestamp?: string }

// ── Typed fetch helpers ────────────────────────────────────────────────────
export const fetchKpi         = (): Promise<KpiMetrics>            => api.get<Envelope<KpiMetrics>>('/metrics/kpi').then(r => r.data.data)
export const fetchPerformance = (range = '1h'): Promise<PerformanceDataPoint[]> => api.get<Envelope<{ data: PerformanceDataPoint[] }>>(`/metrics/performance?range=${range}`).then(r => r.data.data.data)
export const fetchConnections = (): Promise<DbConnection[]>        => api.get<Envelope<{ connections: DbConnection[] }>>('/metrics/connections').then(r => r.data.data.connections)
export const fetchStorage     = (): Promise<DatabaseStorage[]>     => api.get<Envelope<{ databases: DatabaseStorage[] }>>('/metrics/storage').then(r => r.data.data.databases)
export const fetchSlowQueries = (): Promise<SlowQuery[]>           => api.get<Envelope<{ queries: SlowQuery[] }>>('/metrics/slow-queries').then(r => r.data.data.queries)
export const fetchAlerts      = (): Promise<Alert[]>               => api.get<Envelope<{ alerts: Alert[] }>>('/metrics/alerts').then(r => r.data.data.alerts)
export const fetchMysqlDetail = (): Promise<MySqlDetailResponse>  => api.get<Envelope<MySqlDetailResponse>>('/mysql/detail').then(r => r.data.data)

export async function fetchMongoDetail(): Promise<MongoDetailResponse> {
  try {
    const res = await api.get<Envelope<MongoDetailResponse>>('/mongo/detail')
    return res.data.data
  } catch (err) {
    // Retry once for transient backend/proxy restarts that may return 5xx.
    if (axios.isAxiosError(err) && (err.response?.status ?? 0) >= 500) {
      await new Promise(resolve => setTimeout(resolve, 350))
      const retryRes = await api.get<Envelope<MongoDetailResponse>>('/mongo/detail')
      return retryRes.data.data
    }
    throw err
  }
}

export async function exportData(
  format: 'json' | 'csv',
  sections: string[],
  engine: string,
  range: string
): Promise<Blob> {
  const res = await api.post('/export', { format, sections, engine, range }, { responseType: 'blob' })
  return res.data as Blob
}

export async function login(username: string, password: string): Promise<{ token: string }> {
  const res = await api.post<{ token: string }>('/auth/login', { username, password })
  return res.data
}
