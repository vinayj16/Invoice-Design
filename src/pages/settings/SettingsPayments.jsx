import { useApp } from '../../context/AppContext'
import InfoBox from '../../components/InfoBox'

const CURRENCY_POSITION_OPTIONS = [
  { value: 'left', label: 'Left ($100.00)' },
  { value: 'right', label: 'Right (100.00$)' },
  { value: 'left_space', label: 'Left with space ($ 100.00)' },
  { value: 'right_space', label: 'Right with space (100.00 $)' },
]

export default function SettingsPayments() {
  const app = useApp()
  const settings = app?.settings ?? {}
  const setSettings = app?.setSettings
  const p = settings?.payments ?? {}

  const update = (key, value) => {
    if (!setSettings) return
    setSettings('payments', { ...p, [key]: value })
  }

  const save = () => alert('Payment settings saved.')

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Payments</h1>
      <div className="bg-white rounded-lg shadow border border-slate-200 p-6 space-y-6">
        <h3 className="text-lg font-bold text-slate-800">Payment Settings</h3>
        <InfoBox>Here you will find all of the Payment related settings.</InfoBox>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Currency Symbol</label>
          <input
            type="text"
            value={p.currencySymbol || ''}
            onChange={(e) => update('currencySymbol', e.target.value)}
            className="w-full max-w-[100px] border border-slate-300 rounded-lg px-3 py-2"
            placeholder=""
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Currency Position</label>
          <select
            value={p.currencyPosition || 'left'}
            onChange={(e) => update('currencyPosition', e.target.value)}
            className="w-full max-w-[240px] border border-slate-300 rounded-lg px-3 py-2 bg-white"
          >
            {CURRENCY_POSITION_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Thousand Separator</label>
          <input
            type="text"
            value={p.thousandSeparator || ''}
            onChange={(e) => update('thousandSeparator', e.target.value)}
            className="w-full max-w-[80px] border border-slate-300 rounded-lg px-3 py-2"
            placeholder=""
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Decimal Separator</label>
          <input
            type="text"
            value={p.decimalSeparator || ''}
            onChange={(e) => update('decimalSeparator', e.target.value)}
            className="w-full max-w-[80px] border border-slate-300 rounded-lg px-3 py-2"
            placeholder=""
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Number of Decimals</label>
          <input
            type="number"
            min={0}
            max={4}
            value={p.numberDecimals || 2}
            onChange={(e) => update('numberDecimals', Number(e.target.value) || 0)}
            className="w-full max-w-[80px] border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Payment Page</label>
          <select
            value={p.paymentPage || 'Payment'}
            onChange={(e) => update('paymentPage', e.target.value)}
            className="w-full max-w-[240px] border border-slate-300 rounded-lg px-3 py-2 bg-white"
          >
            <option value="Payment">Payment</option>
            <option value="Checkout">Checkout</option>
            <option value="Pay Now">Pay Now</option>
          </select>
          <p className="mt-1 text-xs text-slate-500">
            Choose a page to use for PayPal and other{' '}
            <a href="#payment-gateway" className="text-blue-600 underline hover:no-underline">
              available payment gateway
            </a>{' '}
            messages and other confirmations. A blank page named Payment would be perfect.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Payment Page Footer</label>
          <textarea
            value={p.paymentPageFooter || ''}
            onChange={(e) => update('paymentPageFooter', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono text-sm min-h-[80px]"
            rows={4}
            placeholder=""
          />
          <p className="mt-1 text-xs text-slate-500">
            The footer will be displayed at the bottom of the payment page. Basic HTML is allowed. Use this to provide
            additional payment instructions, if desired.
          </p>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="bg-white rounded-lg shadow border border-slate-200 p-6 space-y-6">
        <h3 className="text-lg font-bold text-slate-800">Payment Methods</h3>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Bank</label>
          <p className="text-xs text-slate-500 mb-1">Displayed on the Invoice</p>
          <textarea
            value={p.bank || ''}
            onChange={(e) => update('bank', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono text-sm min-h-[100px]"
            rows={4}
            placeholder=""
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Generic Payment</label>
          <p className="text-xs text-slate-500 mb-1">Displayed on the Invoice</p>
          <textarea
            value={p.genericPayment || ''}
            onChange={(e) => update('genericPayment', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono text-sm min-h-[100px]"
            rows={5}
            placeholder=""
          />
          <p className="mt-1 text-xs text-slate-500">
            Set a generic message or include further instructions for the user on how to pay. HTML is allowed.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">PayPal Gateway</label>
          <input
            type="text"
            value={p.paypalGateway || ''}
            onChange={(e) => update('paypalGateway', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            placeholder=""
          />
        </div>

        <button
          onClick={save}
          className="px-5 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
        >
          Save
        </button>
      </div>
    </div>
  )
}
