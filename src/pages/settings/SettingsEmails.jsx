import { useApp } from '../../context/AppContext'

const REMINDER_DAY_OPTIONS = ['30', '15', '7', '5', '3', '2', '1']

function TextInput({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-slate-300 rounded-lg px-3 py-2"
      />
    </div>
  )
}

function TextArea({ label, value, onChange, rows = 4 }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono text-sm"
      />
    </div>
  )
}

export default function SettingsEmails() {
  const { settings, setSettings } = useApp()
  const e = settings.emails || {}

  const update = (key, value) => setSettings('emails', { [key]: value })

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Email Settings</h1>
      <div className="space-y-6">
        {/* General email settings */}
        <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">General Settings</h3>
          <div className="space-y-4">
            <TextInput label="From Name" value={e.fromName || ''} onChange={(v) => update('fromName', v)} placeholder="Ultrakey IT" />
            <TextInput label="From Email" type="email" value={e.fromEmail || ''} onChange={(v) => update('fromEmail', v)} placeholder="support@ultrakeyit.com" />
            <TextInput label="Reply-To Email" type="email" value={e.replyTo || ''} onChange={(v) => update('replyTo', v)} placeholder="support@ultrakeyit.com" />
            <div className="flex items-center gap-2">
              <input id="bcc" type="checkbox" checked={!!e.bccClient} onChange={(ev) => update('bccClient', ev.target.checked)} className="h-4 w-4" />
              <label htmlFor="bcc" className="text-sm text-slate-700">Bcc client on all outgoing emails</label>
            </div>
          </div>
        </div>

        {/* Quote available */}
        <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800">Quote Available</h3>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={!!e.quoteEnabled} onChange={(ev) => update('quoteEnabled', ev.target.checked)} className="h-4 w-4" />
              <span className="text-sm text-slate-600">Enable</span>
            </label>
          </div>
          <div className="space-y-4">
            <TextInput label="Subject" value={e.quoteSubject || ''} onChange={(v) => update('quoteSubject', v)} />
            <TextArea label="Content" value={e.quoteBody || ''} onChange={(v) => update('quoteBody', v)} rows={6} />
            <TextInput label="Button Text" value={e.quoteButton || ''} onChange={(v) => update('quoteButton', v)} />
          </div>
        </div>

        {/* Invoice available */}
        <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800">Invoice Available</h3>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={!!e.invoiceEnabled} onChange={(ev) => update('invoiceEnabled', ev.target.checked)} className="h-4 w-4" />
              <span className="text-sm text-slate-600">Enable</span>
            </label>
          </div>
          <div className="space-y-4">
            <TextInput label="Subject" value={e.invoiceSubject || ''} onChange={(v) => update('invoiceSubject', v)} />
            <TextArea label="Content" value={e.invoiceBody || ''} onChange={(v) => update('invoiceBody', v)} rows={6} />
            <TextInput label="Button Text" value={e.invoiceButton || ''} onChange={(v) => update('invoiceButton', v)} />
          </div>
        </div>

        {/* Payment received */}
        <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800">Payment Received</h3>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={!!e.paymentEnabled} onChange={(ev) => update('paymentEnabled', ev.target.checked)} className="h-4 w-4" />
              <span className="text-sm text-slate-600">Enable</span>
            </label>
          </div>
          <div className="space-y-4">
            <TextInput label="Subject" value={e.paymentSubject || ''} onChange={(v) => update('paymentSubject', v)} />
            <TextArea label="Content" value={e.paymentBody || ''} onChange={(v) => update('paymentBody', v)} rows={6} />
          </div>
        </div>

        {/* Payment reminder */}
        <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800">Payment Reminder</h3>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={!!e.reminderEnabled} onChange={(ev) => update('reminderEnabled', ev.target.checked)} className="h-4 w-4" />
              <span className="text-sm text-slate-600">Enable</span>
            </label>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">When to Send</label>
              <div className="flex flex-wrap gap-3">
                {REMINDER_DAY_OPTIONS.map((d) => (
                  <label key={d} className="flex items-center gap-1 text-sm">
                    <input
                      type="checkbox"
                      checked={e.reminderDays?.includes(d)}
                      onChange={(ev) => {
                        const checked = ev.target.checked
                        const current = e.reminderDays || []
                        const next = checked ? [...current, d] : current.filter((x) => x !== d)
                        update('reminderDays', next)
                      }}
                    />
                    {d} day{d !== '1' && 's'} before due
                  </label>
                ))}
              </div>
            </div>
            <TextInput label="Subject" value={e.reminderSubject || ''} onChange={(v) => update('reminderSubject', v)} />
            <TextArea label="Content" value={e.reminderBody || ''} onChange={(v) => update('reminderBody', v)} rows={6} />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => alert('Email settings saved.')}
            className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}
