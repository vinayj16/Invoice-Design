import { jsPDF } from 'jspdf'

/** Strip HTML for plain-text PDF output */
function stripHtml(html) {
  if (!html || typeof html !== 'string') return ''
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function getBusiness(settings) {
  const b = settings?.business || {}
  return {
    name: b.legalName || 'Ultrakey IT Solutions Private Limited',
    address: [b.address, [b.city, b.state, b.zip].filter(Boolean).join(', '), b.country].filter(Boolean).join('\n'),
    phone: b.phone || '+91 63004 40316',
    email: b.email || 'support@ultrakeyit.com',
    website: b.website || 'www.ultrakeyit.com',
  }
}

export function downloadInvoicePdf(invoice, client, settings) {
  const doc = new jsPDF()
  const business = getBusiness(settings)
  const tax = settings?.tax
  let y = 20

  doc.setFontSize(18)
  doc.text(business.name, 20, y)
  y += 8
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  if (business.address) doc.text(business.address, 20, y), (y += 5)
  doc.text(`Phone: ${business.phone} | Email: ${business.email}`, 20, y)
  y += 6
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(14)
  doc.text('INVOICE', 20, y)
  y += 10

  doc.setFontSize(10)
  doc.text(`Invoice #: ${invoice.number}`, 20, y)
  doc.text(`Date: ${invoice.date ? new Date(invoice.date).toLocaleDateString() : ''}`, 120, y)
  y += 6
  doc.text(`Due: ${invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : '—'}`, 20, y)
  y += 10

  if (client) {
    doc.text('Bill To:', 20, y)
    y += 5
    doc.text(client.name || '—', 20, y)
    y += 5
    if (client.address) doc.text(client.address, 20, y), (y += 5)
    if (client.email) doc.text(client.email, 20, y), (y += 5)
    y += 5
  }

  const colW = [70, 20, 25, 25, 30]
  const headers = ['Description', 'Qty', 'Rate', 'Amount']
  doc.setFont(undefined, 'bold')
  doc.text(headers[0], 20, y)
  doc.text(headers[1], 20 + colW[0], y)
  doc.text(headers[2], 20 + colW[0] + colW[1], y)
  doc.text(headers[3], 20 + colW[0] + colW[1] + colW[2], y)
  y += 6
  doc.setFont(undefined, 'normal')

  ;(invoice.lineItems || []).forEach((row) => {
    const desc = (row.name || '') + (row.description ? ` - ${row.description}` : '')
    const amount = (row.qty || 0) * (row.rate || 0)
    doc.text(desc.substring(0, 40), 20, y)
    doc.text(String(row.qty ?? ''), 20 + colW[0], y)
    doc.text(`₹${Number(row.rate || 0).toLocaleString()}`, 20 + colW[0] + colW[1], y)
    doc.text(`₹${amount.toLocaleString()}`, 20 + colW[0] + colW[1] + colW[2], y)
    y += 6
  })

  y += 4
  doc.text('Subtotal:', 120, y)
  doc.text(`₹${Number(invoice.subtotal || 0).toLocaleString()}`, 170, y)
  y += 6
  if (tax?.enabled && invoice.tax != null) {
    doc.text(`${tax.label || 'Tax'}:`, 120, y)
    doc.text(`₹${Number(invoice.tax).toLocaleString()}`, 170, y)
    y += 6
  }
  doc.setFont(undefined, 'bold')
  doc.text('Total:', 120, y)
  doc.text(`₹${Number(invoice.total || 0).toLocaleString()}`, 170, y)
  doc.setFont(undefined, 'normal')
  y += 10

  doc.setFontSize(9)
  doc.setTextColor(100, 100, 100)
  doc.text(invoice.status === 'paid' ? 'PAID' : 'Status: Unpaid', 20, y)
  y += 12

  const invTerms = settings?.invoices?.terms
  if (invTerms) {
    doc.setFontSize(9)
    doc.setTextColor(0, 0, 0)
    doc.text('Terms & Conditions:', 20, y)
    y += 6
    doc.setFontSize(8)
    const termsText = stripHtml(invTerms)
    const splitTerms = doc.splitTextToSize(termsText, 170)
    doc.text(splitTerms, 20, y)
    y += splitTerms.length * 5 + 8
  }

  const invFooter = settings?.invoices?.footer
  if (invFooter) doc.text(stripHtml(invFooter), 20, doc.internal.pageSize.height - 15, { maxWidth: 170 })
  doc.text(`Thank you for your business. | ${business.website}`, 20, doc.internal.pageSize.height - 10)

  doc.save(`Invoice-${invoice.number}.pdf`)
}

export function downloadQuotePdf(quote, client, settings) {
  const doc = new jsPDF()
  const business = getBusiness(settings)
  const tax = settings?.tax
  let y = 20

  doc.setFontSize(18)
  doc.text(business.name, 20, y)
  y += 8
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  if (business.address) doc.text(business.address, 20, y), (y += 5)
  doc.text(`Phone: ${business.phone} | Email: ${business.email}`, 20, y)
  y += 6
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(14)
  doc.text('QUOTATION', 20, y)
  y += 10

  doc.setFontSize(10)
  doc.text(`Quote #: ${quote.number}`, 20, y)
  doc.text(`Date: ${quote.date ? new Date(quote.date).toLocaleDateString() : ''}`, 120, y)
  y += 6
  doc.text(`Valid Until: ${quote.validityDate ? new Date(quote.validityDate).toLocaleDateString() : '—'}`, 20, y)
  y += 10

  if (client) {
    doc.text('Quote To:', 20, y)
    y += 5
    doc.text(client.name || '—', 20, y)
    y += 5
    if (client.address) doc.text(client.address, 20, y), (y += 5)
    if (client.email) doc.text(client.email, 20, y), (y += 5)
    y += 5
  }

  const headers = ['Description', 'Qty', 'Rate', 'Amount']
  const colW = [70, 20, 25, 25]
  doc.setFont(undefined, 'bold')
  doc.text(headers[0], 20, y)
  doc.text(headers[1], 90, y)
  doc.text(headers[2], 115, y)
  doc.text(headers[3], 140, y)
  y += 6
  doc.setFont(undefined, 'normal')

  ;(quote.lineItems || []).forEach((row) => {
    const desc = (row.name || '') + (row.description ? ` - ${row.description}` : '')
    const amount = (row.qty || 0) * (row.rate || 0)
    doc.text(desc.substring(0, 40), 20, y)
    doc.text(String(row.qty ?? ''), 90, y)
    doc.text(`₹${Number(row.rate || 0).toLocaleString()}`, 115, y)
    doc.text(`₹${amount.toLocaleString()}`, 140, y)
    y += 6
  })

  y += 4
  doc.text('Subtotal:', 120, y)
  doc.text(`₹${Number(quote.subtotal || 0).toLocaleString()}`, 170, y)
  y += 6
  if (tax?.enabled && quote.tax != null) {
    doc.text(`${tax.label || 'Tax'}:`, 120, y)
    doc.text(`₹${Number(quote.tax).toLocaleString()}`, 170, y)
    y += 6
  }
  doc.setFont(undefined, 'bold')
  doc.text('Total:', 120, y)
  doc.text(`₹${Number(quote.total || 0).toLocaleString()}`, 170, y)
  doc.setFont(undefined, 'normal')
  y += 10

  doc.setFontSize(9)
  doc.setTextColor(100, 100, 100)
  y += 8

  const quoTerms = settings?.quotation?.terms
  if (quoTerms) {
    doc.setFontSize(9)
    doc.setTextColor(0, 0, 0)
    doc.text('Terms & Conditions:', 20, y)
    y += 6
    doc.setFontSize(8)
    const termsText = stripHtml(quoTerms)
    const splitTerms = doc.splitTextToSize(termsText, 170)
    doc.text(splitTerms, 20, y)
    y += splitTerms.length * 5 + 8
  }

  const quoFooter = settings?.quotation?.footer
  if (quoFooter) doc.text(stripHtml(quoFooter), 20, doc.internal.pageSize.height - 15, { maxWidth: 170 })
  doc.text(`Thank you for your interest. | ${business.website}`, 20, doc.internal.pageSize.height - 10)

  doc.save(`Quotation-${quote.number}.pdf`)
}
