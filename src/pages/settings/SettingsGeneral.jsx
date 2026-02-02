import { useApp } from '../../context/AppContext'
import { useState } from 'react'
import InfoBox from '../../components/InfoBox'

const YEAR_START_OPTIONS = [
  { value: '01 Jan', label: '01 Jan' },
  { value: '01 Apr', label: '01 Apr' },
  { value: '01 Jul', label: '01 Jul' },
  { value: '01 Oct', label: '01 Oct' },
]

const YEAR_END_OPTIONS = [
  { value: '31 Dec', label: '31 Dec' },
  { value: '31 Mar', label: '31 Mar' },
  { value: '30 Jun', label: '30 Jun' },
  { value: '30 Sep', label: '30 Sep' },
]

function parseLineItemsText(text) {
  if (!text || !text.trim()) return []
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split('|').map((p) => p.trim())
      const qty = parseInt(parts[0], 10) || 1
      const name = parts[1] || ''
      const rate = parseFloat(parts[2]) || 0
      const description = parts[3] || ''
      return { id: String(Date.now() + Math.random()), qty, name, rate, description, amount: qty * rate }
    })
}

function lineItemsToText(items) {
  if (!items?.length) return ''
  return items
    .map((i) => `${i.qty ?? 1} | ${i.name || ''} | ${i.rate ?? 0} | ${i.description || ''}`)
    .join('\n')
}

export default function SettingsGeneral() {
  const app = useApp()
  const settings = app?.settings ?? {}
  const setSettings = app?.setSettings
  const general = settings?.general ?? {}
  const [yearStart, setYearStart] = useState(general.yearStart ?? '01 Apr')
  const [yearEnd, setYearEnd] = useState(general.yearEnd ?? '31 Mar')
  const [lineItemsText, setLineItemsText] = useState(
    general.preDefinedLineItemsText ?? lineItemsToText(general.preDefinedLineItems) ?? ''
  )

  const save = () => {
    if (!setSettings) return
    const parsed = parseLineItemsText(lineItemsText)
    setSettings('general', {
      yearStart,
      yearEnd,
      preDefinedLineItemsText: lineItemsText,
      preDefinedLineItems: parsed,
    })
    alert('General settings saved.')
  }

  let exampleItems = parseLineItemsText(lineItemsText).slice(0, 3)
  if (exampleItems.length === 0) {
    exampleItems = [{ qty: 1, name: '', rate: 0, amount: 50, description: '' }]
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">General</h1>
      <div className="bg-white rounded-lg shadow border border-slate-200 p-6 space-y-6">
        <h3 className="text-lg font-bold text-slate-800">General Settings</h3>
        <InfoBox>Just some general options.</InfoBox>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
          <input
            type="text"
            value={general.companyName || ''}
            onChange={(e) => setSettings?.('general', { ...general, companyName: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            placeholder=""
          />
          <p className="mt-1 text-xs text-slate-500">Your company name for invoices and quotes</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Year Start</label>
          <select
            value={yearStart}
            onChange={(e) => setYearStart(e.target.value)}
            className="w-full max-w-[140px] border border-slate-300 rounded-lg px-3 py-2 bg-white"
          >
            {YEAR_START_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500">The start date of the fiscal year</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Year End</label>
          <select
            value={yearEnd}
            onChange={(e) => setYearEnd(e.target.value)}
            className="w-full max-w-[140px] border border-slate-300 rounded-lg px-3 py-2 bg-white"
          >
            {YEAR_END_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500">The end date of the fiscal year</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Pre-Defined Line Items</label>
          <textarea
            value={lineItemsText}
            onChange={(e) => setLineItemsText(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono text-sm min-h-[180px]"
            placeholder=""
          />
          <p className="mt-2 text-xs text-slate-600">
            Add 1 line item per line in this format: <strong>Qty | Title | Price | Description</strong>. Each field
            separated with a <strong>|</strong> symbol. Price should be numbers only, no currency symbol. If you prefer
            to have an item blank, you still need the | symbol like so: 1| Web Design || Designing the web
          </p>
        </div>

        <button
          type="button"
          onClick={save}
          className="px-5 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
        >
          Save
        </button>
      </div>

      <div className="mt-8 bg-white rounded-lg shadow border border-slate-200 p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4">
          Pre-Defined Line Items Like below (or) as per existing plan
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full border border-slate-200">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-700 border-r border-slate-200">
                  Qty
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-700 border-r border-slate-200">
                  Item Title
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-700 border-r border-slate-200">
                  Rate (₹)
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-700 border-r border-slate-200">
                  Amount (₹)
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-700">
                  Description
                </th>
              </tr>
            </thead>
            <tbody>
              {exampleItems.map((row, i) => (
                <tr key={i} className="border-b border-slate-100">
                  <td className="px-4 py-3 border-r border-slate-200">
                    <input
                      type="number"
                      readOnly
                      value={row.qty ?? 1}
                      className="w-16 border border-slate-300 rounded px-2 py-1.5 text-sm bg-slate-50"
                    />
                  </td>
                  <td className="px-4 py-3 border-r border-slate-200">
                    <input
                      type="text"
                      readOnly
                      value={row.name || ''}
                      placeholder="Item title"
                      className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm bg-slate-50"
                    />
                  </td>
                  <td className="px-4 py-3 border-r border-slate-200">
                    <input
                      type="text"
                      readOnly
                      value={row.rate != null ? Number(row.rate).toFixed(2) : '0.00'}
                      className="w-24 border border-slate-300 rounded px-2 py-1.5 text-sm bg-slate-50"
                    />
                  </td>
                  <td className="px-4 py-3 border-r border-slate-200">
                    <input
                      type="text"
                      readOnly
                      value={row.amount != null ? Number(row.amount).toFixed(2) : '0.00'}
                      className="w-24 border border-slate-300 rounded px-2 py-1.5 text-sm bg-slate-50"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <textarea
                      readOnly
                      value={row.description || ''}
                      placeholder="Brief description of the work carried out for this line item (optional)"
                      className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm bg-slate-50 min-h-[60px]"
                      rows={2}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
