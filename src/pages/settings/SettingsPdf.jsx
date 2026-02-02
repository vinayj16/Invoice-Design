import { useApp } from '../../context/AppContext'
import { downloadInvoicePdf, downloadQuotePdf } from '../../utils/pdf'
import InvoiceSheet from '../../components/InvoiceSheet'
import QuoteSheet from '../../components/QuoteSheet'

export default function SettingsPdf() {
  const { invoices, quotes, clients: clientData, settings } = useApp()
  const clients = Array.isArray(clientData) ? clientData : []

  const getClient = (id) => clients.find((c) => c.id === id) || null

  const sampleInvoice = () => {
    if (invoices.length) return invoices[0]
    // create a simple sample using predefined settings
    return {
      id: 'sample',
      number: 'SAMPLE-001',
      date: new Date().toISOString(),
      dueDate: new Date().toISOString(),
      lineItems: (
        settings.general?.preDefinedLineItems?.slice(0, 1) || [
          {
            id: 'li1',
            qty: 1,
            name: 'Sample Service',
            rate: 1000,
            description: '',
            amount: 1000,
          },
        ]
      ),
      subtotal: 1000,
      tax: settings.tax?.enabled ? 0 : undefined,
      total: 1000,
      status: 'unpaid',
      clientId: clients[0]?.id,
    }
  }

  const sampleQuote = () => {
    if (quotes.length) return quotes[0]
    return {
      id: 'sampleq',
      number: 'SAMPLE-QUO-001',
      date: new Date().toISOString(),
      validityDate: new Date().toISOString(),
      lineItems: (
        settings.general?.preDefinedLineItems?.slice(0, 1) || [
          {
            id: 'li1',
            qty: 1,
            name: 'Sample Service',
            rate: 1000,
            description: '',
            amount: 1000,
          },
        ]
      ),
      subtotal: 1000,
      tax: settings.tax?.enabled ? 0 : undefined,
      total: 1000,
      clientId: clients[0]?.id,
    }
  }

  const downloadInv = () => {
    const inv = sampleInvoice()
    const client = getClient(inv.clientId)
    downloadInvoicePdf(inv, client, settings)
  }

  const downloadQuo = () => {
    const q = sampleQuote()
    const client = getClient(q.clientId)
    downloadQuotePdf(q, client, settings)
  }

  const inv = sampleInvoice()
  const invClient = getClient(inv.clientId)
  const quo = sampleQuote()
  const quoClient = getClient(quo.clientId)

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">PDF Settings</h1>

      {/* Invoice preview */}
      <div className="space-y-4 mb-12">
        <h2 className="text-lg font-semibold text-slate-700">Invoice Preview</h2>
        <InvoiceSheet invoice={inv} client={invClient} settings={settings} />
        <div className="text-right">
          <button
            type="button"
            onClick={downloadInv}
            className="mt-3 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Download Invoice PDF
          </button>
        </div>
      </div>

      {/* Quote preview */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-700">Quotation Preview</h2>
        <QuoteSheet quote={quo} client={quoClient} settings={settings} />
        <div className="text-right">
          <button
            type="button"
            onClick={downloadQuo}
            className="mt-3 px-5 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
          >
            Download Quote PDF
          </button>
        </div>
      </div>
    </div>
  )
}
