import { useState, useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

function Collapsible({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden mb-4">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 text-left font-medium text-slate-800"
      >
        {title}
        <span className="text-slate-500">{open ? '▼' : '▶'}</span>
      </button>
      {open && <div className="p-4 bg-white">{children}</div>}
    </div>
  )
}

function LineItems({ items, onChange, preDefined, currencySymbol, hideAdjust }) {
  const add = () => {
    onChange([...items, { id: '', name: '', description: '', qty: 1, adjust: 0, rate: 0, amount: 0, taxable: true }])
  }
  const update = (index, field, value) => {
    const next = [...items]
    next[index] = { ...next[index], [field]: value }
    if (field === 'qty' || field === 'rate' || field === 'adjust') {
      const row = next[index]
      const base = (row.qty || 0) * (row.rate || 0)
      const adj = 1 + (Number(row.adjust) || 0) / 100
      next[index].amount = Math.round(base * adj * 100) / 100
    }
    onChange(next)
  }
  const remove = (index) => onChange(items.filter((_, i) => i !== index))

  const pickPreDefined = (item) => {
    const qty = item.qty ?? 1
    const rate = item.rate ?? 0
    onChange([
      ...items,
      { id: '', name: item.name || '', description: item.description || '', qty, rate, adjust: 0, amount: qty * rate, taxable: true },
    ])
  }

  return (
    <div className="space-y-4">
      {items.map((row, i) => (
        <div key={i} className="border border-slate-200 rounded-lg p-4 bg-slate-50/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-600">Item {i + 1}</span>
            <button type="button" onClick={() => remove(i)} className="text-red-500 hover:text-red-700 text-sm">
              Remove Item
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-3">
            <div>
              <label className="block text-xs text-slate-500 mb-0.5">Qty</label>
              <input
                type="number"
                min={1}
                value={row.qty ?? ''}
                onChange={(e) => { const q = Number(e.target.value) || 0; update(i, 'qty', q) }}
                className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-slate-500 mb-0.5">Item Title</label>
              <input
                type="text"
                placeholder="Item title"
                value={row.name || ''}
                onChange={(e) => update(i, 'name', e.target.value)}
                className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
              />
            </div>
            {!hideAdjust && (
              <div>
                <label className="block text-xs text-slate-500 mb-0.5">Adjust (%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={row.adjust ?? 0}
                  onChange={(e) => update(i, 'adjust', e.target.value)}
                  className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-xs text-slate-500 mb-0.5">Rate ({currencySymbol})</label>
              <input
                type="number"
                step="0.01"
                value={row.rate ?? ''}
                onChange={(e) => { const r = Number(e.target.value) || 0; update(i, 'rate', r) }}
                className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
              />
            </div>
            <div className="flex items-end">
              <span className="text-sm text-slate-700 font-medium">
                Amount ({currencySymbol}): {Number(row.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 items-start">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs text-slate-500 mb-0.5">Description</label>
              <textarea
                placeholder="Brief description (optional)"
                value={row.description || ''}
                onChange={(e) => update(i, 'description', e.target.value)}
                className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
                rows={2}
              />
            </div>
            <label className="flex items-center gap-2 mt-5">
              <input
                type="checkbox"
                checked={row.taxable !== false}
                onChange={(e) => update(i, 'taxable', e.target.checked)}
              />
              <span className="text-sm text-slate-700">Taxable</span>
            </label>
          </div>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <label className="block text-sm text-slate-600">Add a pre-defined line item</label>
        <select
          className="border border-slate-300 rounded px-3 py-1.5 text-sm"
          value=""
          onChange={(e) => {
            const id = e.target.value
            if (!id) return
            const item = preDefined?.find((p, idx) => String(p.id || idx) === id) || preDefined?.[Number(id)]
            if (item) pickPreDefined(item)
            e.target.value = ''
          }}
        >
          <option value="">— Select —</option>
          {(preDefined || []).map((p, idx) => (
            <option key={p.id || idx} value={p.id ?? idx}>{p.name}</option>
          ))}
        </select>
      </div>
      <button type="button" onClick={add} className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700">
        Add Another Item
      </button>
    </div>
  )
}

export default function InvoiceAdd() {
  const navigate = useNavigate()
  const app = useApp()
  const clients = app?.clients ?? []
  const settings = app?.settings ?? {}
  const addInvoice = app?.addInvoice
  const [saving, setSaving] = useState(false)
  const invSettings = settings?.invoices ?? {}
  const dueDays = invSettings.dueDays ?? 15
  const prefix = invSettings.prefix || 'INV'
  const suffix = invSettings.suffix || ''
  const nextNum = invSettings.nextNumber ?? 1
  const invoiceNumberPreview = `${prefix}${String(nextNum).padStart(4, '0')}${suffix}`
  const today = new Date().toISOString().slice(0, 10)
  const defaultDue = useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() + dueDays)
    return d.toISOString().slice(0, 10)
  }, [dueDays])

  const [form, setForm] = useState({
    title: '',
    description: '',
    clientId: '',
    status: 'draft',
    date: today,
    dueDate: defaultDue,
    orderNumber: '',
    lineItems: [{ id: '', name: '', description: '', qty: 0, adjust: 0, rate: 0, amount: 0, taxable: true }],
    notes: '',
    terms: invSettings.terms || '',
    discount: 0,
    paidAmount: 0,
  })

  const subtotal = form.lineItems.reduce((s, r) => s + (r.amount || 0), 0)
  const taxConfig = settings?.tax ?? {}
  const taxRate = taxConfig?.rate ?? 18
  const taxLabel = taxConfig?.label || 'GST'
  const taxAmount = taxConfig?.enabled
    ? (taxConfig.inclusive ? subtotal - subtotal / (1 + taxRate / 100) : (subtotal * taxRate) / 100)
    : 0
  const discount = Number(form.discount) || 0
  const paidAmount = Number(form.paidAmount) || 0
  const totalBeforePaid = (taxConfig?.enabled && !taxConfig.inclusive ? subtotal + taxAmount : subtotal) - discount
  const totalDue = Math.max(0, totalBeforePaid - paidAmount)

  const currencySymbol = settings?.payments?.currencySymbol ?? '₹'

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.clientId) {
      alert('Please select a client.')
      return
    }
    if (typeof addInvoice !== 'function') {
      alert('App is not ready. Please refresh the page.')
      return
    }
    try {
      setSaving(true)
      await addInvoice({
        clientId: form.clientId,
        date: form.date,
        dueDate: form.dueDate || defaultDue,
        lineItems: form.lineItems,
        subtotal,
        tax: taxAmount,
        total: totalDue,
        notes: form.notes,
      })
      navigate('/invoices')
    } catch (err) {
      alert('Failed to create invoice: ' + (err.response?.data?.error || err.message))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">12. Add New Invoice</h1>
      <p className="text-slate-600 text-sm mb-4">Add New Invoice</p>
      <input
        type="text"
        placeholder="Enter Invoice title"
        value={form.title}
        onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
        className="w-full max-w-xl border border-slate-300 rounded-lg px-3 py-2 mb-6"
      />

      <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-6">
        {/* Left column – main content */}
        <div className="flex-1 min-w-0">
          <Collapsible title="Description" defaultOpen={true}>
            <div className="border border-slate-300 rounded-lg overflow-hidden">
              <div className="flex flex-wrap gap-1 p-2 bg-slate-100 border-b border-slate-300">
                <button type="button" className="px-2 py-1 text-sm bg-slate-200 rounded hover:bg-slate-300">Add Media</button>
                <button type="button" className="px-2 py-1 text-sm bg-slate-200 rounded hover:bg-slate-300">Add Form</button>
                <button type="button" className="px-2 py-1 text-sm bg-slate-200 rounded hover:bg-slate-300">Add Contact Form</button>
                <span className="border-l border-slate-300 mx-1" />
                <button type="button" className="px-2 py-1 text-sm bg-slate-200 rounded font-bold">B</button>
                <button type="button" className="px-2 py-1 text-sm bg-slate-200 rounded italic">I</button>
                <button type="button" className="px-2 py-1 text-sm bg-slate-200 rounded underline">U</button>
                <span className="border-l border-slate-300 mx-1" />
                <span className="text-xs text-slate-500 self-center ml-2">Visual</span>
                <span className="text-xs text-slate-400 self-center">|</span>
                <span className="text-xs text-slate-400 self-center">Code</span>
              </div>
              <textarea
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full p-3 text-sm min-h-[120px] border-0 resize-y"
                placeholder="Invoice description..."
                rows={5}
              />
            </div>
          </Collapsible>

          <Collapsible title="Line Items" defaultOpen={true}>
            <LineItems
              items={form.lineItems}
              onChange={(lineItems) => setForm((p) => ({ ...p, lineItems }))}
              preDefined={settings?.general?.preDefinedLineItems}
              currencySymbol={currencySymbol}
              hideAdjust={invSettings.hideAdjust}
            />
          </Collapsible>

          <div className="border border-slate-200 rounded-lg p-4 mb-4 bg-slate-50/50">
            <div className="text-right space-y-1 text-sm">
              <p>Sub Total: {currencySymbol}{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
              {taxConfig?.enabled && (
                <p>{taxLabel} ({taxRate}%): {currencySymbol}{taxAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
              )}
              <p>
                Discount: -{currencySymbol}{discount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                <button type="button" onClick={() => { const v = prompt('Discount amount', form.discount); if (v != null) setForm((p) => ({ ...p, discount: v })) }} className="ml-2 text-blue-600 underline">add</button>
              </p>
              <p>
                Paid: -{currencySymbol}{paidAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                <button type="button" onClick={() => { const v = prompt('Paid amount', form.paidAmount); if (v != null) setForm((p) => ({ ...p, paidAmount: v })) }} className="ml-2 text-blue-600 underline">add</button>
              </p>
              <p className="font-bold text-base pt-2">Total Due: {currencySymbol}{totalDue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
            </div>
          </div>

          <Collapsible title="Payments" defaultOpen={false}>
            <p className="text-sm text-slate-500 mb-3">Record payments against this invoice after publishing, or use the Paid field above.</p>
            <button type="button" className="px-4 py-2 bg-slate-200 text-slate-700 text-sm rounded-lg hover:bg-slate-300">Add Another Payment</button>
          </Collapsible>

          <Collapsible title="Terms & Conditions" defaultOpen={true}>
            <textarea
              value={form.terms}
              onChange={(e) => setForm((p) => ({ ...p, terms: e.target.value }))}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[100px]"
              placeholder="Terms and conditions..."
              rows={4}
            />
            <p className="text-xs text-slate-500 mt-2">Payment Methods: {settings?.invoices?.paymentMethods || '—'}</p>
          </Collapsible>

          <p className="text-sm text-slate-500 mt-4">Thank you for using our service.</p>
        </div>

        {/* Right sidebar */}
        <aside className="w-full lg:w-80 shrink-0 space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4 sticky top-4">
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-blue-400"
            >
              {saving ? 'Publishing...' : 'Publish'}
            </button>

            <Collapsible title="Invoice Details" defaultOpen={true}>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Link to="/clients" className="text-sm text-blue-600 underline">Select Client</Link>
                  <Link to="/clients/new" className="text-sm text-blue-600 underline">Add New Client</Link>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-0.5">Choose client</label>
                  {clients.length === 0 && (
                    <p className="text-amber-600 text-xs mb-1">No clients yet. <Link to="/clients/new" className="underline">Add a client</Link> first.</p>
                  )}
                  <select
                    required
                    value={form.clientId}
                    onChange={(e) => setForm((p) => ({ ...p, clientId: e.target.value }))}
                    className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
                  >
                    <option value="">— Select —</option>
                    {Array.isArray(clients) && clients.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-0.5">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                    className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
                  >
                    <option value="draft">Draft</option>
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-0.5">Invoice Number</label>
                  <input type="text" readOnly value={invoiceNumberPreview} className="w-full border border-slate-200 rounded px-2 py-1.5 text-sm bg-slate-50" />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-0.5">Order Number</label>
                  <input
                    type="text"
                    value={form.orderNumber}
                    onChange={(e) => setForm((p) => ({ ...p, orderNumber: e.target.value }))}
                    className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-0.5">Created Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                    className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-0.5">Due Date</label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
                    className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
                  />
                </div>
              </div>
            </Collapsible>

            <Collapsible title="Payment Settings" defaultOpen={true}>
              <div className="space-y-2">
                <div>
                  <label className="block text-xs text-slate-500 mb-0.5">Default Currency</label>
                  <select className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm" readOnly>
                    <option>Default Currency</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-0.5">Currency Symbol</label>
                  <input type="text" readOnly value={currencySymbol} className="w-full border border-slate-200 rounded px-2 py-1.5 text-sm bg-slate-50 max-w-[60px]" />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span>Generic</span>
                  </label>
                </div>
              </div>
            </Collapsible>

            <Collapsible title="Tax Settings" defaultOpen={true}>
              <div className="space-y-2">
                <div>
                  <label className="block text-xs text-slate-500 mb-0.5">Prices entered with tax</label>
                  <select className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm" readOnly>
                    <option>No, I will enter prices exclusively</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-0.5">Tax Rate (%)</label>
                  <input type="text" readOnly value={taxRate} className="w-full border border-slate-200 rounded px-2 py-1.5 text-sm bg-slate-50 max-w-[60px]" />
                </div>
              </div>
            </Collapsible>
          </div>
        </aside>
      </form>
    </div>
  )
}
