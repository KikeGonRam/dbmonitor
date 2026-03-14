import express from 'express'
import cors    from 'cors'
import helmet  from 'helmet'
import morgan  from 'morgan'
import rateLimit from 'express-rate-limit'

import authRouter        from './routes/auth'
import metricsRouter     from './routes/metrics'
import exportRouter      from './routes/export'
import mysqlRouter       from './routes/mysql'
import mongoRouter       from './routes/mongo'
import { errorHandler, notFound } from './middleware/errorHandler'

const app = express()

// ── Security middleware ────────────────────────────────────────────────────
app.use(helmet())
app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000' }))
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))

// ── Rate limiting ──────────────────────────────────────────────────────────
app.use('/api/auth', rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 20,
  message: { success: false, error: 'Too many login attempts' },
}))

// ── Body parsing ───────────────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))

// ── Health check ───────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// ── API Routes ─────────────────────────────────────────────────────────────
app.use('/api/auth',    authRouter)
app.use('/api/metrics', metricsRouter)
app.use('/api/export',  exportRouter)
app.use('/api/mysql',   mysqlRouter)
app.use('/api/mongo',   mongoRouter)

// ── Error handlers ─────────────────────────────────────────────────────────
app.use(notFound)
app.use(errorHandler)

export default app
