import { useApp } from '../../context/AppContext'
import InfoBox from '../../components/InfoBox'

export default function SettingsQuotation() {
  const app = useApp()
  const settings = app?.settings ?? {}
  const setSettings = app?.setSettings
  const q = settings?.quotation ?? {}

  const update = (key, value) => setSettings?.('quotation', { [key]: value })

  const allAdminChecked = !!(q.adminNotices?.viewed && q.adminNotices?.accepted)
  const toggleAllAdminNotices = () => {
    update('adminNotices', { viewed: !allAdminChecked, accepted: !allAdminChecked })
  }

  return (
    <div className="max-w-3xl">
      <p className="text-slate-600 text-sm mb-4 font-medium">3. Settings → Quotation</p>

      <div className="bg-white rounded-lg shadow border border-slate-200 p-6 space-y-8">
        <section>
          <h2 className="text-lg font-semibold text-slate-800 mb-2">Quote Settings</h2>
          <InfoBox>Here you will find all the settings for Quotes.</InfoBox>

          <div className="space-y-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Prefix</label>
              <input
                type="text"
                value={q.prefix ?? 'QUO'}
                onChange={(e) => update('prefix', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                placeholder="e.g. ABCQ"
              />
              <p className="text-xs text-slate-500 mt-1">Prefix before each Quote number. Can be left blank if you don&apos;t need a prefix.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Suffix</label>
              <input
                type="text"
                value={q.suffix ?? ''}
                onChange={(e) => update('suffix', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                placeholder="Optional"
              />
              <p className="text-xs text-slate-500 mt-1">Suffix after each Quote number. Can be left blank if you don&apos;t need a suffix.</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="autoIncrement"
                type="checkbox"
                checked={q.autoIncrement !== false}
                onChange={(e) => update('autoIncrement', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-teal-600"
              />
              <label htmlFor="autoIncrement" className="text-sm text-slate-700">Yes, Increment Quote numbers by one. Recommended.</label>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Next Number</label>
              <input
                type="text"
                value={q.nextNumber != null ? String(q.nextNumber).padStart(2, '0') : '1'}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '')
                  update('nextNumber', v ? parseInt(v, 10) : 1)
                }}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 max-w-[80px]"
                placeholder="12"
              />
              <p className="text-xs text-slate-500 mt-1">The next number to use for auto-incrementing. Can use leading zeros.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Quote Valid For</label>
              <input
                type="number"
                min={1}
                value={q.validityDays ?? 30}
                onChange={(e) => update('validityDays', Math.max(1, parseInt(e.target.value, 10) || 30))}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 max-w-[80px]"
                placeholder="11"
              />
              <p className="text-xs text-slate-500 mt-1">Number of days each Quote is valid for. This will automatically set the date in the &apos;Valid Until&apos; field. Can be overridden on individual Quotes.</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="hideAdjust"
                type="checkbox"
                checked={!!q.hideAdjust}
                onChange={(e) => update('hideAdjust', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-teal-600"
              />
              <label htmlFor="hideAdjust" className="text-sm text-slate-700">Yes, hide the Adjust field on line items. I won&apos;t need this field.</label>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Terms & Conditions</label>
              <textarea
                value={q.terms ?? ''}
                onChange={(e) => update('terms', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 font-sans text-sm"
                rows={4}
                placeholder="This is a fixed price quote..."
              />
              <p className="text-xs text-slate-500 mt-1">Terms and conditions displayed on the Quote. Can be overridden on individual Quotes. Basic HTML is allowed.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Footer</label>
              <textarea
                value={q.footer ?? ''}
                onChange={(e) => update('footer', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 font-sans text-sm"
                rows={4}
                placeholder="Thanks for choosing..."
              />
              <p className="text-xs text-slate-500 mt-1">This footer will be displayed at the bottom of each Quote. Basic HTML is allowed.</p>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 pt-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-2">Accepting Quotes</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <input
                id="acceptQuoteButton"
                type="checkbox"
                checked={q.acceptQuoteButton !== false}
                onChange={(e) => update('acceptQuoteButton', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-teal-600"
              />
              <label htmlFor="acceptQuoteButton" className="text-sm text-slate-700">Yes, show the &apos;Accept Quote&apos; button on Quotes.</label>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Accepted Quote Action</label>
              <select
                value={q.acceptedQuoteAction ?? 'convert'}
                onChange={(e) => update('acceptedQuoteAction', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              >
                <option value="convert">Convert Quote to Invoice and send to client</option>
                <option value="convert_only">Convert Quote to Invoice only</option>
                <option value="notify_only">Notify admin only</option>
              </select>
              <p className="text-xs text-slate-500 mt-1">Action to perform automatically when client accepts a Quote.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Accept Quote Text</label>
              <textarea
                value={q.acceptQuoteText ?? ''}
                onChange={(e) => update('acceptQuoteText', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 font-sans text-sm"
                rows={3}
                placeholder="Please Note: After accepting this Quote an Invoice will be automatically generated..."
              />
              <p className="text-xs text-slate-500 mt-1">Text to add to the &apos;Accept Quote&apos; status. Basic HTML is allowed.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Accepted Quote Message</label>
              <textarea
                value={q.acceptedQuoteMessage ?? ''}
                onChange={(e) => update('acceptedQuoteMessage', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 font-sans text-sm"
                rows={2}
                placeholder="You have accepted the Quote. An Invoice will be created shortly."
              />
              <p className="text-xs text-slate-500 mt-1">Message to display if client accepts the Quote. Basic HTML is allowed. Leave blank for the default message.</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="declineReasonRequired"
                type="checkbox"
                checked={!!q.declineReasonRequired}
                onChange={(e) => update('declineReasonRequired', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-teal-600"
              />
              <label htmlFor="declineReasonRequired" className="text-sm text-slate-700">Yes, make the &apos;Reason for declining&apos; field required.</label>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Declined Quote Message</label>
              <textarea
                value={q.declinedQuoteMessage ?? ''}
                onChange={(e) => update('declinedQuoteMessage', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 font-sans text-sm"
                rows={2}
                placeholder="Optional message when client declines."
              />
              <p className="text-xs text-slate-500 mt-1">Message to display if client declines the Quote. Basic HTML is allowed. Leave blank for the default message.</p>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 pt-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-2">Admin Notices</h2>
          <p className="text-sm text-slate-600 mb-4">These settings define which notices may be displayed in your admin area.</p>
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
                checked={!!q.adminNotices?.viewed}
                onChange={(e) => update('adminNotices', { ...(q.adminNotices || {}), viewed: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-teal-600"
              />
              <span className="text-sm text-slate-700">Quote Viewed</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={!!q.adminNotices?.accepted}
                onChange={(e) => update('adminNotices', { ...(q.adminNotices || {}), accepted: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-teal-600"
              />
              <span className="text-sm text-slate-700">Quote Accepted</span>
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
                  name="quoteTemplate"
                  value={tpl}
                  checked={(q.template || 'default') === tpl}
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
              value={q.customCss ?? ''}
              onChange={(e) => update('customCss', e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono text-sm"
              rows={4}
              placeholder="body {}"
            />
            <p className="text-xs text-slate-500 mt-1">Add custom CSS to your Quotes.</p>
          </div>
        </section>

        <div className="flex justify-start pt-2">
          <button
            type="button"
            onClick={() => alert('Quotation settings saved.')}
            className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}
