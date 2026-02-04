import { prisma } from '../lib/prisma.js'

export const getNextNumber = async (userId, type) => {
    const section = type === 'invoice' ? 'invoices' : 'quotation'

    const settings = await prisma.settings.findUnique({
        where: {
            userId_section: {
                userId,
                section
            }
        }
    })

    const config = settings?.data || {
        prefix: type === 'invoice' ? 'INV' : 'QUO',
        suffix: '',
        nextNumber: 1,
        autoIncrement: true
    }

    const prefix = config.prefix || (type === 'invoice' ? 'INV' : 'QUO')
    const suffix = config.suffix || ''
    const next = config.nextNumber || 1
    const padding = 4

    const number = `${prefix}${String(next).padStart(padding, '0')}${suffix}`

    const model = type === 'invoice' ? prisma.invoice : prisma.quotation
    const exists = await model.findFirst({
        where: { userId, number }
    })

    if (exists && config.autoIncrement) {
        return number
    }

    return number
}

export const incrementNumber = async (userId, type) => {
    const section = type === 'invoice' ? 'invoices' : 'quotation'

    const settings = await prisma.settings.findUnique({
        where: {
            userId_section: {
                userId,
                section
            }
        }
    })

    if (!settings) return

    const data = settings.data
    if (data.autoIncrement !== false) {
        const current = data.nextNumber || 1
        const newData = { ...data, nextNumber: current + 1 }

        await prisma.settings.update({
            where: { id: settings.id },
            data: { data: newData }
        })
    }
}
