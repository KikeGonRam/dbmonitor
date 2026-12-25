import { Router } from 'express'
import { mysqlDetail } from '../controllers/metricsController'
import { authenticate } from '../middleware/authenticate'

const router = Router()
router.use(authenticate)

router.get('/detail', mysqlDetail)

export default router
