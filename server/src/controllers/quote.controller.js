import { prisma } from '../lib/prisma.js'
import { getNextNumber, incrementNumber } from '../services/number.service.js'
import { generateQuotePDF } from '../services/pdf.service.js'
import { sendQuoteEmail } from '../services/email.service.js'

export const getQuotes = async (req, res, next) => {
    try {
        const userId = req.user.id
        const page = parseInt(req.query.page) || 1
        const limit = parseInt(req.query.limit) || 10
        const clientId = req.query.clientId

        const where = {
            userId,
            ...(clientId && { clientId })
        }

        const total = await prisma.quotation.count({ where })

        const quotes = await prisma.quotation.findMany({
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
            data: quotes,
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

export const createQuote = async (req, res, next) => {
    try {
        const data = req.validatedBody
        const userId = req.user.id

        let number = data.number
        if (!number) {
            number = await getNextNumber(userId, 'quotation')
        }

        const quote = await prisma.quotation.create({
            data: {
                ...data,
                number,
                userId
            }
        })

        if (!data.number) {
            await incrementNumber(userId, 'quotation')
        }

        res.status(201).json(quote)
    } catch (error) {
        next(error)
    }
}

export const getQuote = async (req, res, next) => {
    try {
        const { id } = req.params
        const userId = req.user.id

        const quote = await prisma.quotation.findFirst({
            where: { id, userId },
            include: {
                client: true
            }
        })

        if (!quote) {
            return res.status(404).json({ error: 'Quotation not found' })
        }

        res.json(quote)
    } catch (error) {
        next(error)
    }
}

export const updateQuote = async (req, res, next) => {
    try {
        const { id } = req.params
        const userId = req.user.id
        const data = req.validatedBody

        const existing = await prisma.quotation.findFirst({
            where: { id, userId }
        })

        if (!existing) {
            return res.status(404).json({ error: 'Quotation not found' })
        }

        const updated = await prisma.quotation.update({
            where: { id },
            data
        })

        res.json(updated)
    } catch (error) {
        next(error)
    }
}

export const deleteQuote = async (req, res, next) => {
    try {
        const { id } = req.params
        const userId = req.user.id

        const existing = await prisma.quotation.findFirst({
            where: { id, userId }
        })

        if (!existing) {
            return res.status(404).json({ error: 'Quotation not found' })
        }

        await prisma.quotation.delete({
            where: { id }
        })

        res.json({ message: 'Quotation deleted successfully' })
    } catch (error) {
        next(error)
    }
}

export const downloadQuotePdf = async (req, res, next) => {
    try {
        const { id } = req.params
        const userId = req.user.id

        const quote = await prisma.quotation.findFirst({
            where: { id, userId },
            include: { client: true }
        })

        if (!quote) return res.status(404).json({ error: 'Quotation not found' })

        const settings = await prisma.settings.findMany({ where: { userId } })
        const settingsObj = settings.reduce((acc, curr) => {
            acc[curr.section] = curr.data
            return acc
        }, {})

        const pdfBuffer = await generateQuotePDF(quote, quote.client, settingsObj)

        res.setHeader('Content-Type', 'application/pdf')
        res.setHeader('Content-Disposition', `attachment; filename=Quotation-${quote.number}.pdf`)
        res.send(pdfBuffer)
    } catch (error) {
        next(error)
    }
}

export const emailQuote = async (req, res, next) => {
    try {
        const { id } = req.params
        const userId = req.user.id

        const quote = await prisma.quotation.findFirst({
            where: { id, userId },
            include: { client: true }
        })

        if (!quote) return res.status(404).json({ error: 'Quotation not found' })

        const settings = await prisma.settings.findMany({ where: { userId } })
        const settingsObj = settings.reduce((acc, curr) => {
            acc[curr.section] = curr.data
            return acc
        }, {})

        const pdfBuffer = await generateQuotePDF(quote, quote.client, settingsObj)
        await sendQuoteEmail(quote, quote.client, settingsObj, pdfBuffer)

        res.json({ message: 'Email sent successfully' })
    } catch (error) {
        next(error)
    }
}
