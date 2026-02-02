import { useApp } from '../../context/AppContext'
import InfoBox from '../../components/InfoBox'

const FIELDS = [
  { key: 'quoteLabel', label: 'Quote Label', placeholder: 'Quote' },
  { key: 'quoteLabelPlural', label: 'Quote Label Plural', placeholder: 'Quotes' },
  { key: 'invoiceLabel', label: 'Invoice Label', placeholder: 'Invoice' },
  { key: 'invoiceLabelPlural', label: 'Invoice Label Plural', placeholder: 'Invoices' },
  { key: 'qtyLabel', label: 'Hrs/Qty', placeholder: 'Hrs/Qty' },
  { key: 'serviceLabel', label: 'Service', placeholder: 'Service' },
  { key: 'rateLabel', label: 'Rate/Price', placeholder: 'Rate/Price' },
  { key: 'adjustLabel', label: 'Adjust', placeholder: 'Adjust' },
  { key: 'subTotalLabel', label: 'Sub Total', placeholder: 'Sub Total' },
  { key: 'discountLabel', label: 'Discount', placeholder: 'Discount' },
  { key: 'totalLabel', label: 'Total', placeholder: 'Total' },
  { key: 'totalDueLabel', label: 'Total Due', placeholder: 'Total Due' },
]

export default function SettingsTranslate() {
  const { settings, setSettings } = useApp()
  const t = settings.translate || {}

  const update = (key, value) => setSettings('translate', { [key]: value })

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Translate</h1>
      <div className="bg-white rounded-lg shadow border border-slate-200 p-6 space-y-6">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-slate-800">Translate Settings</h2>
          <InfoBox>
            Here you can translate strings into your own language, or simply change the text to suit your needs.
            <br />
            <span className="text-xs text-slate-500">(PRO) The Easy adds many more fields here, allowing you to translate every piece of text your client sees on your quotes and invoices.</span>
          </InfoBox>
        </div>
        {FIELDS.map(({ key, label, placeholder }) => (
          <div key={key}>
            <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
            <input
              type="text"
              value={t[key] ?? placeholder}
              onChange={(e) => update(key, e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
            />
          </div>
        ))}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => alert('Translate settings saved.')}
            className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}
