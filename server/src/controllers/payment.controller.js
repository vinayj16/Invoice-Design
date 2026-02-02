import { prisma } from '../lib/prisma.js'

export const getPayments = async (req, res, next) => {
    try {
        const userId = req.user.id
        const page = parseInt(req.query.page) || 1
        const limit = parseInt(req.query.limit) || 50
        const invoiceId = req.query.invoiceId

        const where = {
            userId,
            ...(invoiceId && { invoiceId })
        }

        const total = await prisma.payment.count({ where })

        const payments = await prisma.payment.findMany({
            where,
            skip: (page - 1) * limit,
            take: limit,
            orderBy: { date: 'desc' },
            include: {
                invoice: {
                    select: { number: true, total: true, status: true }
                }
            }
        })

        res.json({
            data: payments,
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

export const createPayment = async (req, res, next) => {
    try {
        const userId = req.user.id
        const { invoiceId, amount, date, method, notes } = req.validatedBody

        const invoice = await prisma.invoice.findFirst({
            where: { id: invoiceId, userId }
        })

        if (!invoice) {
            return res.status(404).json({ error: 'Invoice not found' })
        }

        const payment = await prisma.payment.create({
            data: {
                userId,
                invoiceId,
                amount: parseFloat(amount),
                date: date ? new Date(date) : new Date(),
                method: method || 'Other',
                notes: notes || null
            }
        })

        // Mark invoice as paid if total payments >= invoice total
        const totalPaid = await prisma.payment.aggregate({
            where: { invoiceId },
            _sum: { amount: true }
        })
        const sum = totalPaid._sum?.amount ?? 0
        if (sum >= invoice.total) {
            await prisma.invoice.update({
                where: { id: invoiceId },
                data: { status: 'paid' }
            })
        }

        res.status(201).json(payment)
    } catch (error) {
        next(error)
    }
}

export const deletePayment = async (req, res, next) => {
    try {
        const { id } = req.params
        const userId = req.user.id

        const payment = await prisma.payment.findFirst({
            where: { id, userId }
        })

        if (!payment) {
            return res.status(404).json({ error: 'Payment not found' })
        }

        await prisma.payment.delete({
            where: { id }
        })

        // Re-check invoice; if total payments < total, set status back to unpaid
        const invoice = await prisma.invoice.findUnique({
            where: { id: payment.invoiceId }
        })
        if (invoice) {
            const totalPaid = await prisma.payment.aggregate({
                where: { invoiceId: payment.invoiceId },
                _sum: { amount: true }
            })
            const sum = totalPaid._sum?.amount ?? 0
            await prisma.invoice.update({
                where: { id: payment.invoiceId },
                data: { status: sum >= invoice.total ? 'paid' : 'unpaid' }
            })
        }

        res.json({ message: 'Payment deleted successfully' })
    } catch (error) {
        next(error)
    }
}
