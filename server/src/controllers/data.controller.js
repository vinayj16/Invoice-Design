import { prisma } from '../lib/prisma.js'

export const exportData = async (req, res, next) => {
    try {
        const userId = req.user.id

        const [settings, clients, invoices, quotations, payments] = await Promise.all([
            prisma.settings.findMany({ where: { userId } }),
            prisma.client.findMany({ where: { userId } }),
            prisma.invoice.findMany({ where: { userId }, include: { client: { select: { id: true } } } }),
            prisma.quotation.findMany({ where: { userId }, include: { client: { select: { id: true } } } }),
            prisma.payment.findMany({ where: { userId } })
        ])

        const settingsObj = settings.reduce((acc, curr) => {
            acc[curr.section] = curr.data
            return acc
        }, {})

        res.json({
            exportedAt: new Date().toISOString(),
            settings: settingsObj,
            clients: clients.map(({ userId: _, ...c }) => c),
            invoices: invoices.map(({ userId: _, client, ...inv }) => inv),
            quotes: quotations.map(({ userId: _, client, ...q }) => q),
            payments: payments.map(({ userId: _, ...p }) => p)
        })
    } catch (error) {
        next(error)
    }
}

export const importData = async (req, res, next) => {
    try {
        const userId = req.user.id
        const body = req.body || {}

        if (body.settings && typeof body.settings === 'object') {
            for (const [section, data] of Object.entries(body.settings)) {
                await prisma.settings.upsert({
                    where: {
                        userId_section: { userId, section }
                    },
                    update: { data },
                    create: { userId, section, data }
                })
            }
        }

        const clientIdMap = {}
        if (Array.isArray(body.clients)) {
            for (const c of body.clients) {
                const existing = await prisma.client.findFirst({
                    where: { userId, email: c.email || undefined }
                })
                if (existing) {
                    const updated = await prisma.client.update({
                        where: { id: existing.id },
                        data: { name: c.name, email: c.email, phone: c.phone, address: c.address, city: c.city, state: c.state, zip: c.zip, country: c.country, taxId: c.taxId }
                    })
                    clientIdMap[c.id] = updated.id
                } else {
                    const created = await prisma.client.create({
                        data: {
                            userId,
                            name: c.name || 'Imported Client',
                            email: c.email,
                            phone: c.phone,
                            address: c.address,
                            city: c.city,
                            state: c.state,
                            zip: c.zip,
                            country: c.country,
                            taxId: c.taxId
                        }
                    })
                    clientIdMap[c.id] = created.id
                }
            }
        }

        if (Array.isArray(body.invoices)) {
            for (const inv of body.invoices) {
                const clientId = clientIdMap[inv.clientId] || inv.clientId
                const existing = await prisma.invoice.findFirst({
                    where: { userId, number: inv.number }
                })
                const payload = {
                    clientId,
                    date: inv.date ? new Date(inv.date) : new Date(),
                    dueDate: inv.dueDate ? new Date(inv.dueDate) : new Date(),
                    lineItems: inv.lineItems || [],
                    subtotal: Number(inv.subtotal) || 0,
                    tax: Number(inv.tax) || 0,
                    total: Number(inv.total) || 0,
                    notes: inv.notes,
                    status: inv.status || 'unpaid'
                }
                if (existing) {
                    await prisma.invoice.update({
                        where: { id: existing.id },
                        data: payload
                    })
                } else {
                    await prisma.invoice.create({
                        data: {
                            userId,
                            number: inv.number || `INV-${Date.now()}`,
                            ...payload
                        }
                    })
                }
            }
        }

        if (Array.isArray(body.quotes)) {
            for (const q of body.quotes) {
                const clientId = clientIdMap[q.clientId] || q.clientId
                const existing = await prisma.quotation.findFirst({
                    where: { userId, number: q.number }
                })
                const payload = {
                    clientId,
                    date: q.date ? new Date(q.date) : new Date(),
                    validityDate: q.validityDate ? new Date(q.validityDate) : new Date(),
                    lineItems: q.lineItems || [],
                    subtotal: Number(q.subtotal) || 0,
                    tax: Number(q.tax) || 0,
                    total: Number(q.total) || 0,
                    notes: q.notes
                }
                if (existing) {
                    await prisma.quotation.update({
                        where: { id: existing.id },
                        data: payload
                    })
                } else {
                    await prisma.quotation.create({
                        data: {
                            userId,
                            number: q.number || `QUO-${Date.now()}`,
                            ...payload
                        }
                    })
                }
            }
        }

        res.json({ message: 'Data imported successfully' })
    } catch (error) {
        next(error)
    }
}

export const syncLocal = async (req, res, next) => {
    try {
        const userId = req.user.id
        const body = req.body || {}

        if (body.settings && typeof body.settings === 'object') {
            for (const [section, data] of Object.entries(body.settings)) {
                const existing = await prisma.settings.findUnique({
                    where: { userId_section: { userId, section } }
                })
                const merged = existing ? { ...(existing.data || {}), ...data } : data
                await prisma.settings.upsert({
                    where: { userId_section: { userId, section } },
                    update: { data: merged },
                    create: { userId, section, data: merged }
                })
            }
        }

        const [settings, clients, invoices, quotations, payments] = await Promise.all([
            prisma.settings.findMany({ where: { userId } }),
            prisma.client.findMany({ where: { userId } }),
            prisma.invoice.findMany({ where: { userId } }),
            prisma.quotation.findMany({ where: { userId } }),
            prisma.payment.findMany({ where: { userId } })
        ])
        const settingsObj = settings.reduce((acc, curr) => { acc[curr.section] = curr.data; return acc }, {})
        res.json({
            settings: settingsObj,
            clients,
            invoices,
            quotes: quotations,
            payments
        })
    } catch (error) {
        next(error)
    }
}
