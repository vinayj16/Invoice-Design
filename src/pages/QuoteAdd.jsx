import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

function LineItems({ items, onChange, preDefined, taxRate, taxableOnly }) {
  const add = () => {
    onChange([...items, { name: '', description: '', qty: 1, adjust: 0, rate: 0, amount: 0, taxable: true }])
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

  return (
    <div className="space-y-4">
      {items.map((row, i) => (
        <div key={i} className="border border-slate-200 rounded-lg p-4 bg-slate-50/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-600">Item {i + 1}</span>
            <button type="button" onClick={() => remove(i)} className="text-red-500 hover:text-red-700 text-sm">
              ✕ Remove Item
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-3">
            <div>
              <label className="block text-xs text-slate-500 mb-0.5">Qty</label>
              <input
                type="number"
                min={1}
                value={row.qty ?? ''}
                onChange={(e) => {
                  const q = Number(e.target.value) || 0
                  update(i, 'qty', q)
                }}
                className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-slate-500 mb-0.5">Item Title</label>
              <input
                type="text"
                placeholder="Item title"
                value={row.name}
                onChange={(e) => update(i, 'name', e.target.value)}
                className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
              />
            </div>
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
            <div>
              <label className="block text-xs text-slate-500 mb-0.5">Rate (₹)</label>
              <input
                type="number"
                step="0.01"
                value={row.rate ?? ''}
                onChange={(e) => {
                  const r = Number(e.target.value) || 0
                  update(i, 'rate', r)
                  update(i, 'amount', (row.qty || 0) * r * (1 + (Number(row.adjust) || 0) / 100))
                }}
                className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
              />
            </div>
            <div className="flex items-end">
              <span className="text-sm text-slate-700 font-medium">
                Amount (₹): {Number(row.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 items-start">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs text-slate-500 mb-0.5">Description</label>
              <textarea
                placeholder="Brief description of the work carried out for this line item (optional)"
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
            const item = preDefined?.find((p) => (p.id || p.name) === id) || preDefined?.[Number(id)]
            if (item) {
              const qty = item.qty ?? 1
              const rate = item.rate ?? 0
              onChange([
                ...items,
                { name: item.name || '', description: item.description || '', qty, rate, adjust: 0, amount: qty * rate, taxable: true },
              ])
            }
            e.target.value = ''
          }}
        >
          <option value="">— Select —</option>
          {(preDefined || []).map((p, idx) => (
            <option key={p.id || idx} value={p.id || idx}>{p.name}</option>
          ))}
        </select>
      </div>
      <button type="button" onClick={add} className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700">
        Add Another item
      </button>
    </div>
  )
}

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

export default function QuoteAdd() {
  const navigate = useNavigate()
  const app = useApp()
  const clients = app?.clients ?? []
  const settings = app?.settings ?? {}
  const addQuote = app?.addQuote
  const [saving, setSaving] = useState(false)
  const quotePrefix = settings.quotation?.prefix || 'QUO'
  const quoteNextNum = settings.quotation?.nextNumber ?? 1
  const quoteNumberPreview = `${quotePrefix}-${String(quoteNextNum).padStart(4, '0')}`

  const [form, setForm] = useState({
    title: '',
    description: '',
    clientId: '',
    status: 'draft',
    date: new Date().toISOString().slice(0, 10),
    validityDate: new Date().toISOString().slice(0, 10),
    lineItems: [{ name: '', description: '', qty: 0, adjust: 0, rate: 0, amount: 0, taxable: true }],
    terms: settings.quotation?.terms || '',
    allowComments: true,
    allowTrackbacks: false,
    discount: 0,
  })

  const subtotal = form.lineItems.reduce((s, r) => s + (r.amount || 0), 0)
  const taxConfig = settings.tax || {}
  const taxRate = taxConfig?.rate ?? 18
  const taxAmount = taxConfig?.enabled
    ? (taxConfig.inclusive ? subtotal - subtotal / (1 + taxRate / 100) : (subtotal * taxRate) / 100)
    : 0
  const discount = Number(form.discount) || 0
  const total = (taxConfig?.enabled && !taxConfig.inclusive ? subtotal + taxAmount : subtotal) - discount

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.clientId) {
      alert('Please select a client.')
      return
    }
    if (typeof addQuote !== 'function') {
      alert('App is not ready. Please refresh the page.')
      return
    }
    try {
      setSaving(true)
      await addQuote({
        clientId: form.clientId,
        title: form.title,
        date: form.date,
        validityDate: form.validityDate,
        lineItems: form.lineItems,
        subtotal,
        tax: taxAmount,
        discount,
        total,
        terms: form.terms,
        notes: form.description,
      })
      navigate('/quotes')
    } catch (err) {
      alert('Failed to create quotation: ' + (err.response?.data?.error || err.message))
    } finally {
      setSaving(false)
    }
  }

  const currencySymbol = settings.payments?.currencySymbol ?? '₹'

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Add New Quote</h1>
      <input
        type="text"
        placeholder="Enter Quote title"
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
                <button type="button" className="px-2 py-1 text-sm bg-blue-600 text-white rounded">Add Media</button>
                <button type="button" className="px-2 py-1 text-sm bg-slate-200 rounded">B</button>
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
                placeholder="Quote description..."
                rows={5}
              />
            </div>
          </Collapsible>

          <Collapsible title="Line Items" defaultOpen={true}>
            <LineItems
              items={form.lineItems}
              onChange={(lineItems) => setForm((p) => ({ ...p, lineItems }))}
              preDefined={settings.general?.preDefinedLineItems}
              taxRate={taxRate}
            />
          </Collapsible>

          <div className="border border-slate-200 rounded-lg p-4 mb-4 bg-slate-50/50">
            <div className="text-right space-y-1 text-sm">
              <p>Sub Total: {currencySymbol}{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
              {taxConfig?.enabled && (
                <p>{taxConfig.label} ({taxRate}%): {currencySymbol}{taxAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
              )}
              <p>
                Discount: -{currencySymbol}{discount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                <button type="button" onClick={() => { const v = prompt('Discount amount', form.discount); if (v != null) setForm((p) => ({ ...p, discount: v })) }} className="ml-2 text-blue-600 underline">edit</button>
              </p>
              <p className="font-bold text-base pt-2">Total Due: {currencySymbol}{total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
            </div>
          </div>

          <Collapsible title="Terms & Conditions" defaultOpen={true}>
            <textarea
              value={form.terms}
              onChange={(e) => setForm((p) => ({ ...p, terms: e.target.value }))}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[100px]"
              placeholder="Terms and conditions..."
              rows={4}
            />
          </Collapsible>

          <Collapsible title="Discussion" defaultOpen={false}>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.allowComments}
                onChange={(e) => setForm((p) => ({ ...p, allowComments: e.target.checked }))}
              />
              <span className="text-sm">Allow comments</span>
            </label>
            <label className="flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                checked={form.allowTrackbacks}
                onChange={(e) => setForm((p) => ({ ...p, allowTrackbacks: e.target.checked }))}
              />
              <span className="text-sm">Allow trackbacks and pingbacks</span>
            </label>
          </Collapsible>
        </div>

        {/* Right column – sidebar */}
        <aside className="w-full lg:w-80 shrink-0 space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4 sticky top-4">
            <div className="flex gap-2 mb-4">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-blue-400"
              >
                {saving ? 'Saving...' : 'Publish'}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSubmit({ preventDefault: () => { } })}
                className="px-4 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 disabled:opacity-50"
              >
                Save Draft
              </button>
            </div>

            <Collapsible title="Quote Details" defaultOpen={true}>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Link to="/clients" className="text-sm text-blue-600 underline">Existing Client</Link>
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
                    <option value="sent">Sent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-0.5">Quote Number</label>
                  <input type="text" readOnly value={quoteNumberPreview} className="w-full border border-slate-200 rounded px-2 py-1.5 text-sm bg-slate-50" />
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
                  <label className="block text-xs text-slate-500 mb-0.5">Valid Until Date</label>
                  <input
                    type="date"
                    value={form.validityDate}
                    onChange={(e) => setForm((p) => ({ ...p, validityDate: e.target.value }))}
                    className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm"
                  />
                </div>
              </div>
            </Collapsible>

            <Collapsible title="Payment Settings" defaultOpen={true}>
              <div className="space-y-2">
                <div>
                  <label className="block text-xs text-slate-500 mb-0.5">Currency</label>
                  <select className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm" readOnly>
                    <option>Default Currency</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-0.5">Currency Symbol</label>
                  <input type="text" readOnly value={currencySymbol} className="w-full border border-slate-200 rounded px-2 py-1.5 text-sm bg-slate-50 max-w-[60px]" />
                </div>
              </div>
            </Collapsible>

            <Collapsible title="Tax Settings" defaultOpen={true}>
              <div className="space-y-2">
                <div>
                  <label className="block text-xs text-slate-500 mb-0.5">Prices entered with tax</label>
                  <select className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm" readOnly>
                    <option>No. I will enter prices exclusively</option>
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
