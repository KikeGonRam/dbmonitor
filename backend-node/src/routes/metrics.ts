import { Router } from 'express'
import * as metricsController from '../controllers/metricsController'
import { authenticate } from '../middleware/authenticate'

const router = Router()
router.use(authenticate)

router.get('/kpi', metricsController.kpi)
router.get('/performance', metricsController.performance)
router.get('/slow-queries', metricsController.slowQueries)
router.get('/connections', metricsController.connections)
router.get('/storage', metricsController.storage)
router.get('/alerts', metricsController.alerts)

export default router
