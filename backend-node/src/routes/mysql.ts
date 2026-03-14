import { Router, Response } from 'express'
import { authenticate, AuthRequest } from '../middleware/authenticate'
import type { MySqlDetailResponse } from '../../../shared/types'
import { generateMockMysqlDetail } from '../utils/mockData'

const router = Router()
router.use(authenticate)

// GET /api/mysql/detail
router.get('/detail', (_req: AuthRequest, res: Response) => {
  const data: MySqlDetailResponse = generateMockMysqlDetail()
  res.json({ success: true, data, timestamp: new Date().toISOString(), engine: 'mysql' })
})

export default router
