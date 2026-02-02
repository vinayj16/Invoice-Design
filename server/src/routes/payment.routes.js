import express from 'express'
import { getPayments, createPayment, deletePayment } from '../controllers/payment.controller.js'
import { authenticate } from '../middleware/auth.js'
import { validate, schemas } from '../middleware/validation.js'

const router = express.Router()

router.use(authenticate)

router.get('/', getPayments)
router.post('/', validate(schemas.payment), createPayment)
router.delete('/:id', deletePayment)

export default router
