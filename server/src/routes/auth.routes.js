import express from 'express'
import { register, login, getMe } from '../controllers/auth.controller.js'
import { authenticate } from '../middleware/auth.js'
import { validate, schemas } from '../middleware/validation.js'

const router = express.Router()

router.post('/register', validate(schemas.register), register)
router.post('/login', validate(schemas.login), login)
router.get('/me', authenticate, getMe)

export default router
