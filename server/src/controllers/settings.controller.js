import { prisma } from '../lib/prisma.js'

export const getAllSettings = async (req, res, next) => {
    try {
        const userId = req.user.id

        const settings = await prisma.settings.findMany({
            where: { userId }
        })

        // Transform array to object { general: {...}, business: {...} }
        const formattedSettings = settings.reduce((acc, curr) => {
            acc[curr.section] = curr.data
            return acc
        }, {})

        res.json(formattedSettings)
    } catch (error) {
        next(error)
    }
}

export const getSettings = async (req, res, next) => {
    try {
        const userId = req.user.id
        const { section } = req.params

        const settings = await prisma.settings.findUnique({
            where: {
                userId_section: {
                    userId,
                    section
                }
            }
        })

        res.json(settings ? settings.data : {})
    } catch (error) {
        next(error)
    }
}

export const updateSettings = async (req, res, next) => {
    try {
        const userId = req.user.id
        const { section } = req.params
        const data = req.validatedBody // or req.body since schema is unknown(true)

        const updated = await prisma.settings.upsert({
            where: {
                userId_section: {
                    userId,
                    section
                }
            },
            update: {
                data
            },
            create: {
                userId,
                section,
                data
            }
        })

        res.json(updated.data)
    } catch (error) {
        next(error)
    }
}
