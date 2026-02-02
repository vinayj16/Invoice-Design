import express from 'express'
import { exportData, importData, syncLocal } from '../controllers/data.controller.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

router.use(authenticate)

router.get('/export', exportData)
router.post('/import', importData)
router.post('/sync-local', syncLocal)

export default router
