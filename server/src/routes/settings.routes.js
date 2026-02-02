import express from 'express'
import { getAllSettings, getSettings, updateSettings } from '../controllers/settings.controller.js'
import { authenticate } from '../middleware/auth.js'
import { validate, schemas } from '../middleware/validation.js'

const router = express.Router()

router.use(authenticate)

router.get('/', getAllSettings)
router.get('/:section', getSettings)
router.put('/:section', validate(schemas.settings), updateSettings)

export default router
