import { Router } from 'express'
import { exportData } from '../controllers/exportController'
import { authenticate } from '../middleware/authenticate'

const router = Router()
router.use(authenticate)

router.post('/', exportData)

export default router
