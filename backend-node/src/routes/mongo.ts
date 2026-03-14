import { Router, Response } from 'express'
import { authenticate, AuthRequest } from '../middleware/authenticate'
import type { MongoDetailResponse } from '../../../shared/types'
import { generateMockMongoDetail } from '../utils/mockData'

const router = Router()
router.use(authenticate)

// GET /api/mongo/detail
router.get('/detail', (_req: AuthRequest, res: Response) => {
  const data: MongoDetailResponse = generateMockMongoDetail()
  res.json({ success: true, data, timestamp: new Date().toISOString(), engine: 'mongodb' })
})

export default router
