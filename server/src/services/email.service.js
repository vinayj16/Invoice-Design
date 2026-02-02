import nodemailer from 'nodemailer'
import { prisma } from '../lib/prisma.js'

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
    },
})

const replacePlaceholders = (text, data) => {
    return text.replace(/{{(\w+)}}/g, (match, key) => data[key] || match)
}

export const sendInvoiceEmail = async (invoice, client, settings, pdfBuffer) => {
    const mailSettings = settings?.mail || {}
    const business = settings?.business || {}
    const emailConfig = settings?.emails || {}

    const placeholderData = {
        company: business.legalName || 'Ultrakey IT',
        type: 'invoice',
        client_name: client.name,
        invoice_number: invoice.number,
        year: new Date().getFullYear().toString(),
    }

    const subject = replacePlaceholders(mailSettings.subjectInvoice || 'Invoice from {{company}}', placeholderData)
    const body = replacePlaceholders(mailSettings.body || 'Please find attached your invoice.', placeholderData)

    const mailOptions = {
        from: `"${emailConfig.fromName || business.legalName}" <${emailConfig.fromEmail || process.env.EMAIL_USER}>`,
        to: client.email,
        replyTo: emailConfig.replyTo,
        subject: subject,
        text: body,
        attachments: [
            {
                filename: `Invoice-${invoice.number}.pdf`,
                content: pdfBuffer,
            },
        ],
    }

    try {
        const info = await transporter.sendMail(mailOptions)

        // Log to DB
        await prisma.emailLog.create({
            data: {
                userId: invoice.userId,
                type: 'invoice',
                recipientEmail: client.email,
                subject: subject,
                status: 'sent',
            },
        })

        return info
    } catch (error) {
        console.error('Email send error:', error)
        await prisma.emailLog.create({
            data: {
                userId: invoice.userId,
                type: 'invoice',
                recipientEmail: client.email,
                subject: subject,
                status: 'failed',
                errorMessage: error.message,
            },
        })
        throw error
    }
}

export const sendQuoteEmail = async (quote, client, settings, pdfBuffer) => {
    const mailSettings = settings?.mail || {}
    const business = settings?.business || {}
    const emailConfig = settings?.emails || {}

    const placeholderData = {
        company: business.legalName || 'Ultrakey IT',
        type: 'quotation',
        client_name: client.name,
        quote_number: quote.number,
        year: new Date().getFullYear().toString(),
    }

    const subject = replacePlaceholders(mailSettings.subjectQuotation || 'Quotation from {{company}}', placeholderData)
    const body = replacePlaceholders(mailSettings.body || 'Please find attached your quotation.', placeholderData)

    const mailOptions = {
        from: `"${emailConfig.fromName || business.legalName}" <${emailConfig.fromEmail || process.env.EMAIL_USER}>`,
        to: client.email,
        replyTo: emailConfig.replyTo,
        subject: subject,
        text: body,
        attachments: [
            {
                filename: `Quotation-${quote.number}.pdf`,
                content: pdfBuffer,
            },
        ],
    }

    try {
        const info = await transporter.sendMail(mailOptions)

        // Log to DB
        await prisma.emailLog.create({
            data: {
                userId: quote.userId,
                type: 'quote',
                recipientEmail: client.email,
                subject: subject,
                status: 'sent',
            },
        })

        return info
    } catch (error) {
        console.error('Email send error:', error)
        await prisma.emailLog.create({
            data: {
                userId: quote.userId,
                type: 'quote',
                recipientEmail: client.email,
                subject: subject,
                status: 'failed',
                errorMessage: error.message,
            },
        })
        throw error
    }
}
