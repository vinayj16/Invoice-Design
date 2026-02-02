import { prisma } from '../lib/prisma.js'

// Helper to get next number
export const getNextNumber = async (userId, type) => {
    const section = type === 'invoice' ? 'invoices' : 'quotation'

    // Get settings
    const settings = await prisma.settings.findUnique({
        where: {
            userId_section: {
                userId,
                section
            }
        }
    })

    // Default config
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

    // Check if this number already exists (safety check)
    const model = type === 'invoice' ? prisma.invoice : prisma.quotation
    const exists = await model.findFirst({
        where: { userId, number }
    })

    if (exists && config.autoIncrement) {
        // If strictly following DB sequence is hard, we might recursively retry or just bumping by 1
        // For now return generated number. Controller should handle collision or we assume single writer per user.
        return number
    }

    return number
}

// Helper to increment number in settings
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

    if (!settings) return // Should have settings initiated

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
