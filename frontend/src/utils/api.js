import axios from 'axios';
export const api = axios.create({
    baseURL: '/api',
    timeout: 10000,
    headers: { 'Content-Type': 'application/json' },
});
// Attach JWT on every request
api.interceptors.request.use(config => {
    const token = localStorage.getItem('dbm_token');
    if (token)
        config.headers.Authorization = `Bearer ${token}`;
    return config;
});
// Global 401 handler
api.interceptors.response.use(res => res, err => {
    if (err.response?.status === 401) {
        localStorage.removeItem('dbm_token');
        window.location.href = '/login';
    }
    return Promise.reject(err);
});
// ── Typed fetch helpers ────────────────────────────────────────────────────
export const fetchKpi = () => api.get('/metrics/kpi').then(r => r.data.data);
export const fetchPerformance = (range = '1h') => api.get(`/metrics/performance?range=${range}`).then(r => r.data.data.data);
export const fetchConnections = () => api.get('/metrics/connections').then(r => r.data.data.connections);
export const fetchStorage = () => api.get('/metrics/storage').then(r => r.data.data.databases);
export const fetchSlowQueries = () => api.get('/metrics/slow-queries').then(r => r.data.data.queries);
export const fetchAlerts = () => api.get('/metrics/alerts').then(r => r.data.data.alerts);
export const fetchMysqlDetail = () => api.get('/mysql/detail').then(r => r.data.data);
export async function fetchMongoDetail() {
    try {
        const res = await api.get('/mongo/detail');
        return res.data.data;
    }
    catch (err) {
        // Retry once for transient backend/proxy restarts that may return 5xx.
        if (axios.isAxiosError(err) && (err.response?.status ?? 0) >= 500) {
            await new Promise(resolve => setTimeout(resolve, 350));
            const retryRes = await api.get('/mongo/detail');
            return retryRes.data.data;
        }
        throw err;
    }
}
export async function exportData(format, sections, engine, range) {
    const res = await api.post('/export', { format, sections, engine, range }, { responseType: 'blob' });
    return res.data;
}
export async function login(username, password) {
    const res = await api.post('/auth/login', { username, password });
    return res.data;
}
