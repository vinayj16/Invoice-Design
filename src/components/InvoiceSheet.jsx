import React from 'react'

export default function InvoiceSheet({ invoice, client, settings }) {
  const business = settings?.business || {}
  const tax = settings?.tax
  const items = invoice.lineItems || []

  // helpers
  const fmt = (n) => (n != null ? `₹${Number(n).toLocaleString()}` : '—')
  const text = (t) => (t ? String(t) : '—')

  return (
    <div className="bg-white shadow-lg border border-slate-300 mx-auto max-w-[210mm] min-h-[297mm] p-[8mm] text-sm text-slate-800 print:shadow-none print:border-none print:max-w-none print:min-h-none print:p-0">
      {/* Header */}
      <div className="p-6 flex justify-between items-start border-b border-slate-300">
        <div>
          {business.logo ? (
            <img src={business.logo} alt="logo" className="h-12 object-contain mb-2" />
          ) : (
            <h2 className="text-2xl font-bold">{business.legalName || 'Company Name'}</h2>
          )}
          <p className="whitespace-pre-line text-xs text-slate-600 max-w-xs">
            {text(business.address)}
          </p>
        </div>
        <div className="text-right space-y-1">
          <h3 className="bg-slate-700 text-white px-3 py-1 text-sm font-semibold">INVOICE</h3>
          <p>Invoice Number: <strong>{invoice.number}</strong></p>
          <p>Invoice Date: {invoice.date ? new Date(invoice.date).toLocaleDateString() : '—'}</p>
          <p>Due Date: {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : '—'}</p>
          <div className="bg-slate-600 text-white px-3 py-1 mt-2">TOTAL DUE {fmt(invoice.total)}</div>
        </div>
      </div>

      {/* From / To */}
      <div className="flex border-b border-slate-300">
        <div className="flex-1 border-r border-slate-300 p-4 bg-slate-100">
          <h4 className="font-semibold mb-1">From:</h4>
          <p className="whitespace-pre-line text-xs leading-4">
            {business.legalName}
            {business.address && `\n${business.address}`}
            {business.email && `\n${business.email}`}
          </p>
        </div>
        <div className="flex-1 p-4 bg-slate-100">
          <h4 className="font-semibold mb-1">To:</h4>
          <p className="whitespace-pre-line text-xs leading-4">
            {client?.name || 'Client Name'}
            {client?.address && `\n${client.address}`}
            {client?.email && `\n${client.email}`}
          </p>
        </div>
      </div>

      {/* Line items */}
      <table className="w-full text-xs">
        <thead>
          <tr className="bg-slate-700 text-white">
            <th className="px-2 py-2 text-left w-12">Hrs/Qty</th>
            <th className="px-2 py-2 text-left">Service</th>
            <th className="px-2 py-2 text-right w-24">Rate/Price</th>
            <th className="px-2 py-2 text-right w-20">Adjust</th>
            <th className="px-2 py-2 text-right w-24">Sub Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => {
            const amount = (row.qty || 0) * (row.rate || 0)
            return (
              <tr key={row.id} className="border-b border-slate-200">
                <td className="px-2 py-2 text-right">{row.qty}</td>
                <td className="px-2 py-2">
                  <div className="font-medium text-slate-800 text-xs">{row.name}</div>
                  {row.description && <div className="text-[10px] text-slate-600">{row.description}</div>}
                </td>
                <td className="px-2 py-2 text-right">{fmt(row.rate)}</td>
                <td className="px-2 py-2 text-right">0.00%</td>
                <td className="px-2 py-2 text-right">{fmt(amount)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end pr-6 py-4">
        <table className="text-xs w-60">
          <tbody>
            <tr>
              <td className="py-1 text-slate-600">Sub Total</td>
              <td className="py-1 text-right">{fmt(invoice.subtotal)}</td>
            </tr>
            {tax?.enabled && (
              <tr>
                <td className="py-1 text-slate-600">{tax.label} ({tax.rate}%)</td>
                <td className="py-1 text-right">{fmt(invoice.tax)}</td>
              </tr>
            )}
            {invoice.discount != null && (
              <tr>
                <td className="py-1 text-slate-600">Discount</td>
                <td className="py-1 text-right text-green-700">- {fmt(invoice.discount)}</td>
              </tr>
            )}
            {invoice.paid != null && (
              <tr>
                <td className="py-1 text-slate-600">Paid</td>
                <td className="py-1 text-right text-red-600">{fmt(invoice.paid)}</td>
              </tr>
            )}
            <tr className="bg-slate-700 text-white">
              <td className="py-2 font-semibold">{invoice.paid ? 'TOTAL DUE' : 'TOTAL DUE'}</td>
              <td className="py-2 text-right font-semibold">{fmt(invoice.total)}</td>
            </tr>
            {tax?.enabled && tax.inclusive && (
              <tr>
                <td colSpan={2} className="pt-1 text-[10px] text-slate-500 text-right">
                  Prices are inclusive of {tax.label}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Payment Instructions */}
      {settings.payments?.genericPayment && (
        <div className="p-4 border-t border-slate-300 text-[11px] bg-slate-50" dangerouslySetInnerHTML={{ __html: settings.payments.genericPayment }} />
      )}

      {/* Footer */}
      <div className="p-4 border-t border-slate-300 text-center text-[10px] text-slate-600">
        {settings.invoices?.footer || 'Thanks for choosing our company'}
      </div>
    </div>
  )
}
