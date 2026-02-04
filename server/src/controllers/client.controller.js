import { prisma } from '../lib/prisma.js'

export const getClients = async (req, res, next) => {
    try {
        const userId = req.user.id
        const page = parseInt(req.query.page) || 1
        const limit = parseInt(req.query.limit) || 10
        const search = req.query.search || ''

        const where = {
            userId,
            ...(search && {
                name: { contains: search, mode: 'insensitive' }
            })
        }

        const total = await prisma.client.count({ where })

        const clients = await prisma.client.findMany({
            where,
            skip: (page - 1) * limit,
            take: limit,
            orderBy: { createdAt: 'desc' }
        })

        res.json({
            data: clients,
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

export const createClient = async (req, res, next) => {
    try {
        const data = req.validatedBody
        const userId = req.user.id

        const client = await prisma.client.create({
            data: {
                ...data,
                userId
            }
        })

        res.status(201).json(client)
    } catch (error) {
        next(error)
    }
}

export const getClient = async (req, res, next) => {
    try {
        const { id } = req.params
        const userId = req.user.id

        const client = await prisma.client.findFirst({
            where: { id, userId }
        })

        if (!client) {
            return res.status(404).json({ error: 'Client not found' })
        }

        res.json(client)
    } catch (error) {
        next(error)
    }
}

export const updateClient = async (req, res, next) => {
    try {
        const { id } = req.params
        const userId = req.user.id
        const data = req.validatedBody

        const existing = await prisma.client.findFirst({
            where: { id, userId }
        })

        if (!existing) {
            return res.status(404).json({ error: 'Client not found' })
        }

        const updated = await prisma.client.update({
            where: { id },
            data
        })

        res.json(updated)
    } catch (error) {
        next(error)
    }
}

export const deleteClient = async (req, res, next) => {
    try {
        const { id } = req.params
        const userId = req.user.id

        const existing = await prisma.client.findFirst({
            where: { id, userId }
        })

        if (!existing) {
            return res.status(404).json({ error: 'Client not found' })
        }

        const invoiceCount = await prisma.invoice.count({ where: { clientId: id } })
        if (invoiceCount > 0) {
            return res.status(400).json({
                error: 'Cannot delete client',
                message: 'This client has associated invoices. Please delete them first.'
            })
        }

        await prisma.client.delete({
            where: { id }
        })

        res.json({ message: 'Client deleted successfully' })
    } catch (error) {
        next(error)
    }
}
