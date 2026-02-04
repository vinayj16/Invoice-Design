import { prisma } from '../lib/prisma.js'
import { getNextNumber, incrementNumber } from '../services/number.service.js'
import { generateInvoicePDF } from '../services/pdf.service.js'
import { sendInvoiceEmail } from '../services/email.service.js'

export const getInvoices = async (req, res, next) => {
    try {
        const userId = req.user.id
        const page = parseInt(req.query.page) || 1
        const limit = parseInt(req.query.limit) || 10
        const status = req.query.status
        const clientId = req.query.clientId

        const where = {
            userId,
            ...(status && { status }),
            ...(clientId && { clientId })
        }

        const total = await prisma.invoice.count({ where })

        const invoices = await prisma.invoice.findMany({
            where,
            skip: (page - 1) * limit,
            take: limit,
            orderBy: { createdAt: 'desc' },
            include: {
                client: {
                    select: { name: true, email: true }
                }
            }
        })

        res.json({
            data: invoices,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        })
    } catch (error) {
        next(error)
    }
}

export const createInvoice = async (req, res, next) => {
    try {
        const data = req.validatedBody
        const userId = req.user.id

        let number = data.number
        if (!number) {
            number = await getNextNumber(userId, 'invoice')
        }

        const invoice = await prisma.invoice.create({
            data: {
                ...data,
                number,
                userId
            }
        })

        if (!data.number) {
            await incrementNumber(userId, 'invoice')
        }

        res.status(201).json(invoice)
    } catch (error) {
        next(error)
    }
}

export const getInvoice = async (req, res, next) => {
    try {
        const { id } = req.params
        const userId = req.user.id

        const invoice = await prisma.invoice.findFirst({
            where: { id, userId },
            include: {
                client: true
            }
        })

        if (!invoice) {
            return res.status(404).json({ error: 'Invoice not found' })
        }

        res.json(invoice)
    } catch (error) {
        next(error)
    }
}

export const updateInvoice = async (req, res, next) => {
    try {
        const { id } = req.params
        const userId = req.user.id
        const data = req.validatedBody

        const existing = await prisma.invoice.findFirst({
            where: { id, userId }
        })

        if (!existing) {
            return res.status(404).json({ error: 'Invoice not found' })
        }

        const updated = await prisma.invoice.update({
            where: { id },
            data
        })

        res.json(updated)
    } catch (error) {
        next(error)
    }
}

export const updateInvoiceStatus = async (req, res, next) => {
    try {
        const { id } = req.params
        const userId = req.user.id
        const { status } = req.body

        const existing = await prisma.invoice.findFirst({
            where: { id, userId }
        })

        if (!existing) {
            return res.status(404).json({ error: 'Invoice not found' })
        }

        const updated = await prisma.invoice.update({
            where: { id },
            data: { status }
        })

        res.json(updated)
    } catch (error) {
        next(error)
    }
}

export const deleteInvoice = async (req, res, next) => {
    try {
        const { id } = req.params
        const userId = req.user.id

        const existing = await prisma.invoice.findFirst({
            where: { id, userId }
        })

        if (!existing) {
            return res.status(404).json({ error: 'Invoice not found' })
        }

        await prisma.invoice.delete({
            where: { id }
        })

        res.json({ message: 'Invoice deleted successfully' })
    } catch (error) {
        next(error)
    }
}

export const downloadInvoicePdf = async (req, res, next) => {
    try {
        const { id } = req.params
        const userId = req.user.id

        const invoice = await prisma.invoice.findFirst({
            where: { id, userId },
            include: { client: true }
        })

        if (!invoice) return res.status(404).json({ error: 'Invoice not found' })

        const settings = await prisma.settings.findMany({ where: { userId } })
        const settingsObj = settings.reduce((acc, curr) => {
            acc[curr.section] = curr.data
            return acc
        }, {})

        const pdfBuffer = await generateInvoicePDF(invoice, invoice.client, settingsObj)

        res.setHeader('Content-Type', 'application/pdf')
        res.setHeader('Content-Disposition', `attachment; filename=Invoice-${invoice.number}.pdf`)
        res.send(pdfBuffer)
    } catch (error) {
        next(error)
    }
}

export const emailInvoice = async (req, res, next) => {
    try {
        const { id } = req.params
        const userId = req.user.id

        const invoice = await prisma.invoice.findFirst({
            where: { id, userId },
            include: { client: true }
        })

        if (!invoice) return res.status(404).json({ error: 'Invoice not found' })

        const settings = await prisma.settings.findMany({ where: { userId } })
        const settingsObj = settings.reduce((acc, curr) => {
            acc[curr.section] = curr.data
            return acc
        }, {})

        const pdfBuffer = await generateInvoicePDF(invoice, invoice.client, settingsObj)
        await sendInvoiceEmail(invoice, invoice.client, settingsObj, pdfBuffer)

        res.json({ message: 'Email sent successfully' })
    } catch (error) {
        next(error)
    }
}
