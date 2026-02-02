import express from 'express'
import { getInvoices, createInvoice, getInvoice, updateInvoice, updateInvoiceStatus, deleteInvoice, downloadInvoicePdf, emailInvoice } from '../controllers/invoice.controller.js'
import { authenticate } from '../middleware/auth.js'
import { validate, schemas } from '../middleware/validation.js'
// Note: We'll add PDF/Email routes later after creating those services

const router = express.Router()

router.use(authenticate)

router.get('/', getInvoices)
router.post('/', validate(schemas.invoice), createInvoice)
router.get('/:id', getInvoice)
router.get('/:id/pdf', downloadInvoicePdf)
router.post('/:id/send-email', emailInvoice)
router.put('/:id', validate(schemas.invoice), updateInvoice)
router.patch('/:id/status', validate(schemas.invoiceStatus), updateInvoiceStatus)
router.delete('/:id', deleteInvoice)

export default router
