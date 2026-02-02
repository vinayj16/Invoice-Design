import PDFDocument from 'pdfkit'

/** Strip HTML tags for plain-text PDF output */
function stripHtml(html) {
    if (!html || typeof html !== 'string') return ''
    return html
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
}

export const generateInvoicePDF = (invoice, client, settings) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 50 })
        let buffers = []
        doc.on('data', buffers.push.bind(buffers))
        doc.on('end', () => {
            resolve(Buffer.concat(buffers))
        })
        doc.on('error', reject)

        const business = settings?.business || {}
        const taxSettings = settings?.tax || {}

        // Header
        doc.fontSize(20).text(business.legalName || 'Ultrakey IT Solutions', { align: 'left' })
        doc.fontSize(10).text(business.address || '', { align: 'left' })
        doc.text(`${business.city || ''}, ${business.state || ''} ${business.zip || ''}`, { align: 'left' })
        doc.text(business.country || '', { align: 'left' })
        doc.moveDown()

        doc.fontSize(15).text('INVOICE', { align: 'right' })
        doc.fontSize(10).text(`Invoice #: ${invoice.number}`, { align: 'right' })
        doc.text(`Date: ${new Date(invoice.date).toLocaleDateString()}`, { align: 'right' })
        doc.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, { align: 'right' })
        doc.moveDown()

        // Bill To
        doc.fontSize(12).text('Bill To:', { underline: true })
        doc.fontSize(10).text(client.name)
        if (client.address) doc.text(client.address)
        if (client.email) doc.text(client.email)
        doc.moveDown()

        // Table Header
        const tableTop = 250
        doc.fontSize(10).font('Helvetica-Bold')
        doc.text('Description', 50, tableTop)
        doc.text('Qty', 300, tableTop, { width: 50, align: 'right' })
        doc.text('Rate', 350, tableTop, { width: 100, align: 'right' })
        doc.text('Amount', 450, tableTop, { width: 100, align: 'right' })
        doc.moveDown()
        doc.font('Helvetica')

        let y = tableTop + 20
        invoice.lineItems.forEach((item) => {
            doc.text(item.name, 50, y, { width: 240 })
            doc.text(item.qty.toString(), 300, y, { width: 50, align: 'right' })
            doc.text(item.rate.toFixed(2), 350, y, { width: 100, align: 'right' })
            doc.text(item.amount.toFixed(2), 450, y, { width: 100, align: 'right' })
            y += 20
        })

        doc.moveTo(50, y).lineTo(550, y).stroke()
        y += 10

        // Totals
        doc.text('Subtotal:', 350, y, { width: 100, align: 'right' })
        doc.text(invoice.subtotal.toFixed(2), 450, y, { width: 100, align: 'right' })
        y += 15

        if (taxSettings.enabled) {
            doc.text(`${taxSettings.label || 'Tax'}:`, 350, y, { width: 100, align: 'right' })
            doc.text(invoice.tax.toFixed(2), 450, y, { width: 100, align: 'right' })
            y += 15
        }

        doc.fontSize(12).font('Helvetica-Bold')
        doc.text('Total:', 350, y, { width: 100, align: 'right' })
        doc.text(invoice.total.toFixed(2), 450, y, { width: 100, align: 'right' })
        doc.font('Helvetica')
        y += 25

        // Terms & Conditions (from invoice settings)
        const invTerms = settings?.invoices?.terms
        if (invTerms) {
            const termsText = stripHtml(invTerms)
            doc.fontSize(9).text('Terms & Conditions:', 50, y, { continued: false })
            y += 12
            doc.fontSize(8).text(termsText, 50, y, { width: 500, align: 'left' })
        }

        // Footer (from invoice settings)
        const invFooter = settings?.invoices?.footer
        if (invFooter) {
            doc.fontSize(8).text(stripHtml(invFooter), 50, 700, { align: 'center', width: 500 })
        }

        doc.end()
    })
}

export const generateQuotePDF = (quote, client, settings) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 50 })
        let buffers = []
        doc.on('data', buffers.push.bind(buffers))
        doc.on('end', () => {
            resolve(Buffer.concat(buffers))
        })
        doc.on('error', reject)

        const business = settings?.business || {}
        const taxSettings = settings?.tax || {}

        // Header
        doc.fontSize(20).text(business.legalName || 'Ultrakey IT Solutions', { align: 'left' })
        doc.fontSize(10).text(business.address || '', { align: 'left' })
        doc.text(`${business.city || ''}, ${business.state || ''} ${business.zip || ''}`, { align: 'left' })
        doc.text(business.country || '', { align: 'left' })
        doc.moveDown()

        doc.fontSize(15).text('QUOTATION', { align: 'right' })
        doc.fontSize(10).text(`Quotation #: ${quote.number}`, { align: 'right' })
        doc.text(`Date: ${new Date(quote.date).toLocaleDateString()}`, { align: 'right' })
        doc.text(`Valid Until: ${new Date(quote.validityDate).toLocaleDateString()}`, { align: 'right' })
        doc.moveDown()

        // Quote To
        doc.fontSize(12).text('Quote To:', { underline: true })
        doc.fontSize(10).text(client.name)
        if (client.address) doc.text(client.address)
        if (client.email) doc.text(client.email)
        doc.moveDown()

        // Table Header
        const tableTop = 250
        doc.fontSize(10).font('Helvetica-Bold')
        doc.text('Description', 50, tableTop)
        doc.text('Qty', 300, tableTop, { width: 50, align: 'right' })
        doc.text('Rate', 350, tableTop, { width: 100, align: 'right' })
        doc.text('Amount', 450, tableTop, { width: 100, align: 'right' })
        doc.moveDown()
        doc.font('Helvetica')

        let y = tableTop + 20
        quote.lineItems.forEach((item) => {
            doc.text(item.name, 50, y, { width: 240 })
            doc.text(item.qty.toString(), 300, y, { width: 50, align: 'right' })
            doc.text(item.rate.toFixed(2), 350, y, { width: 100, align: 'right' })
            doc.text(item.amount.toFixed(2), 450, y, { width: 100, align: 'right' })
            y += 20
        })

        doc.moveTo(50, y).lineTo(550, y).stroke()
        y += 10

        // Totals
        doc.text('Subtotal:', 350, y, { width: 100, align: 'right' })
        doc.text(quote.subtotal.toFixed(2), 450, y, { width: 100, align: 'right' })
        y += 15

        if (taxSettings.enabled) {
            doc.text(`${taxSettings.label || 'Tax'}:`, 350, y, { width: 100, align: 'right' })
            doc.text(quote.tax.toFixed(2), 450, y, { width: 100, align: 'right' })
            y += 15
        }

        doc.fontSize(12).font('Helvetica-Bold')
        doc.text('Total:', 350, y, { width: 100, align: 'right' })
        doc.text(quote.total.toFixed(2), 450, y, { width: 100, align: 'right' })
        doc.font('Helvetica')
        y += 25

        // Terms & Conditions (from quotation settings)
        const quoTerms = settings?.quotation?.terms
        if (quoTerms) {
            doc.fontSize(9).text('Terms & Conditions:', 50, y, { continued: false })
            y += 12
            doc.fontSize(8).text(stripHtml(quoTerms), 50, y, { width: 500, align: 'left' })
        }

        // Footer (from quotation settings)
        const quoFooter = settings?.quotation?.footer
        if (quoFooter) {
            doc.fontSize(8).text(stripHtml(quoFooter), 50, 700, { align: 'center', width: 500 })
        }

        doc.end()
    })
}
