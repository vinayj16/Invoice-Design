import { useApp } from '../../context/AppContext'
import InfoBox from '../../components/InfoBox'

export default function SettingsInvoices() {
  const app = useApp()
  const settings = app?.settings ?? {}
  const setSettings = app?.setSettings
  const i = settings?.invoices ?? {}

  const update = (key, value) => setSettings?.('invoices', { [key]: value })

  const allAdminChecked = !!(i.adminNotices?.viewed && i.adminNotices?.paid)
  const toggleAllAdminNotices = () => {
    update('adminNotices', { viewed: !allAdminChecked, paid: !allAdminChecked })
  }

  return (
    <div className="max-w-3xl">
      <p className="text-slate-600 text-sm mb-4 font-medium">4. Settings → Invoices</p>

      <div className="bg-white rounded-lg shadow border border-slate-200 p-6 space-y-8">
        <section>
          <h2 className="text-lg font-semibold text-slate-800 mb-2">Invoice Settings</h2>
          <InfoBox>Here you will find all the settings for invoices.</InfoBox>

          <div className="space-y-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Prefix</label>
              <input
                type="text"
                value={i.prefix ?? 'INV'}
                onChange={(e) => update('prefix', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                placeholder="e.g. AKEYI-"
              />
              <p className="text-xs text-slate-500 mt-1">Prefix before each invoice number. Can be left blank if you don&apos;t need a prefix.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Suffix</label>
              <input
                type="text"
                value={i.suffix ?? ''}
                onChange={(e) => update('suffix', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                placeholder="Optional"
              />
              <p className="text-xs text-slate-500 mt-1">Suffix after each invoice number. Can be left blank if you don&apos;t need a suffix.</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="autoIncrement"
                type="checkbox"
                checked={i.autoIncrement !== false}
                onChange={(e) => update('autoIncrement', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-teal-600"
              />
              <label htmlFor="autoIncrement" className="text-sm text-slate-700">Yes, increment Invoice numbers by one. Recommended.</label>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Next Number</label>
              <input
                type="text"
                value={i.nextNumber != null ? String(i.nextNumber).padStart(4, '0') : '0001'}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '')
                  update('nextNumber', v ? parseInt(v, 10) : 1)
                }}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 max-w-[120px]"
                placeholder="0126"
              />
              <p className="text-xs text-slate-500 mt-1">The next number to use for auto incrementing. Can use leading zeros.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
              <input
                type="number"
                min={1}
                value={i.dueDays ?? 15}
                onChange={(e) => update('dueDays', Math.max(1, parseInt(e.target.value, 10) || 15))}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 max-w-[80px]"
              />
              <p className="text-xs text-slate-500 mt-1">Number of days each invoice is due after the created date. This will automatically set the date in the &apos;Due Date&apos; field. Can be overridden on individual invoices.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Hide Adjust Field</label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="hideAdjust"
                    checked={i.hideAdjust === true}
                    onChange={() => update('hideAdjust', true)}
                    className="h-4 w-4"
                  />
                  <span className="text-sm text-slate-700">Yes, hide the Adjust field on line items, I won&apos;t need this field</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="hideAdjust"
                    checked={i.hideAdjust !== true}
                    onChange={() => update('hideAdjust', false)}
                    className="h-4 w-4"
                  />
                  <span className="text-sm text-slate-700">No, show the Adjust field</span>
                </label>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Terms & Conditions</label>
              <textarea
                value={i.terms ?? ''}
                onChange={(e) => update('terms', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 font-sans text-sm"
                rows={5}
                placeholder="Payment is due within 14 days from date of invoice. Late payment is subject to fees of 5% per month."
              />
              <p className="text-xs text-slate-500 mt-1">Terms and conditions displayed on the invoice. Can be overridden on individual invoices. Basic HTML is allowed.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Footer</label>
              <textarea
                value={i.footer ?? ''}
                onChange={(e) => update('footer', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 font-sans text-sm"
                rows={4}
                placeholder="Thanks for choosing..."
              />
              <p className="text-xs text-slate-500 mt-1">The footer will be displayed at the bottom of each invoice. Basic HTML is allowed.</p>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 pt-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-2">Admin Notices</h2>
          <p className="text-sm text-slate-600 mb-4">These settings allow you to choose which notices may be displayed in your admin area.</p>
          <div className="flex items-center gap-2 mb-3">
            <button
              type="button"
              onClick={toggleAllAdminNotices}
              className="text-sm text-blue-600 hover:underline"
            >
              Select / Deselect All
            </button>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={!!i.adminNotices?.viewed}
                onChange={(e) => update('adminNotices', { ...(i.adminNotices || {}), viewed: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-teal-600"
              />
              <span className="text-sm text-slate-700">Invoice Viewed</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={!!i.adminNotices?.paid}
                onChange={(e) => update('adminNotices', { ...(i.adminNotices || {}), paid: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-teal-600"
              />
              <span className="text-sm text-slate-700">Invoice Paid</span>
            </label>
          </div>
        </section>

        <section className="border-t border-slate-200 pt-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-2">Template Design</h2>
          <p className="text-sm text-slate-600 mb-4">For information on customizing your templates, please see our guide here.</p>
          <div className="grid grid-cols-3 gap-4 mb-4">
            {['default', 'minimal', 'modern'].map((tpl) => (
              <label key={tpl} className="cursor-pointer block">
                <input
                  type="radio"
                  name="invoiceTemplate"
                  value={tpl}
                  checked={(i.template || 'default') === tpl}
                  onChange={() => update('template', tpl)}
                  className="sr-only peer"
                />
                <div className="border-2 rounded-lg p-3 text-center transition peer-checked:border-blue-500 peer-checked:ring-2 peer-checked:ring-blue-200 hover:border-slate-400">
                  <div className="bg-slate-100 rounded aspect-[210/297] mb-2 flex items-center justify-center text-xs text-slate-500 font-mono">A4</div>
                  <span className="text-sm capitalize">{tpl}</span>
                </div>
              </label>
            ))}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Custom CSS</label>
            <textarea
              value={i.customCss ?? ''}
              onChange={(e) => update('customCss', e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono text-sm"
              rows={4}
              placeholder="body {}"
            />
            <p className="text-xs text-slate-500 mt-1">Add custom CSS to your invoices.</p>
          </div>
        </section>

        <div className="flex justify-start pt-2">
          <button
            type="button"
            onClick={() => alert('Invoice settings saved.')}
            className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}
