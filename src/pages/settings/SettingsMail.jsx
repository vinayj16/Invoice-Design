import { useApp } from '../../context/AppContext'
import EmailTemplatePreview from '../../components/EmailTemplatePreview'
import InfoBox from '../../components/InfoBox'

export default function SettingsMail() {
  const { settings, setSettings } = useApp()
  const m = settings.mail || {}

  const update = (key, value) => setSettings('mail', { [key]: value })

  const save = () => alert('Mail template saved.')

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Mail Template</h1>
      <div className="bg-white rounded-lg shadow border border-slate-200 p-6 space-y-6">
        <h3 className="text-lg font-semibold text-slate-800">Mail Template Settings</h3>
        <InfoBox>
          This template is designed for Gmail and other email clients (inline styles, table layout). Placeholders: {'{{client_name}}'}, {'{{invoice_number}}'}, {'{{view_link}}'}, {'{{company}}'}, {'{{year}}'}, {'{{type}}'}.
        </InfoBox>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Invoice Email Subject</label>
          <input
            type="text"
            value={m.subjectInvoice || ''}
            onChange={(e) => update('subjectInvoice', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            placeholder="Invoice from {{company}}"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Quotation Email Subject</label>
          <input
            type="text"
            value={m.subjectQuotation || ''}
            onChange={(e) => update('subjectQuotation', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            placeholder="Quotation from {{company}}"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Greeting</label>
          <input
            type="text"
            value={m.greeting || ''}
            onChange={(e) => update('greeting', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            placeholder="Hi {{client_name}},"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Message (use “new invoice” for highlight)</label>
          <input
            type="text"
            value={m.message || ''}
            onChange={(e) => update('message', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            placeholder="You have a new invoice available ( {{invoice_number}} ) which can be viewed at"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">View link placeholder (for preview)</label>
          <input
            type="text"
            value={m.viewLinkPlaceholder || ''}
            onChange={(e) => update('viewLinkPlaceholder', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            placeholder="https://www.example.com/invoice/{{invoice_number}}"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Button text (use “invoice” for highlight)</label>
          <input
            type="text"
            value={m.buttonText || ''}
            onChange={(e) => update('buttonText', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            placeholder="View this invoice online"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Footer / Copyright</label>
          <input
            type="text"
            value={m.footer || ''}
            onChange={(e) => update('footer', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            placeholder="Copyright {{year}}. {{company}}"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Plain email body (fallback)</label>
          <textarea
            value={m.body || ''}
            onChange={(e) => update('body', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            rows={3}
            placeholder="Please find attached your {{type}}. Thank you for your business."
          />
        </div>

        <div className="flex justify-end">
          <button
            onClick={save}
            className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
          >
            Save
          </button>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-slate-800 mb-3">Email preview</h3>
        <EmailTemplatePreview settings={settings} mail={m} />
      </div>
    </div>
  )
}
