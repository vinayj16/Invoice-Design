import express from 'express'
import { getQuotes, createQuote, getQuote, updateQuote, deleteQuote, downloadQuotePdf, emailQuote } from '../controllers/quote.controller.js'
import { authenticate } from '../middleware/auth.js'
import { validate, schemas } from '../middleware/validation.js'

const router = express.Router()

router.use(authenticate)

router.get('/', getQuotes)
router.post('/', validate(schemas.quotation), createQuote)
router.get('/:id', getQuote)
router.get('/:id/pdf', downloadQuotePdf)
router.post('/:id/send-email', emailQuote)
router.put('/:id', validate(schemas.quotation), updateQuote)
router.delete('/:id', deleteQuote)

export default router
