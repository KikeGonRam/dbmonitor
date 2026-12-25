import { Router } from 'express'
import { mongoDetail } from '../controllers/metricsController'
import { authenticate } from '../middleware/authenticate'

const router = Router()
router.use(authenticate)

router.get('/detail', mongoDetail)

export default router
