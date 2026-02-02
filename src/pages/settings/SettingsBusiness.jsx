import { useApp } from '../../context/AppContext'
import InfoBox from '../../components/InfoBox'

export default function SettingsBusiness() {
  const app = useApp()
  const settings = app?.settings ?? {}
  const setSettings = app?.setSettings
  const b = settings?.business ?? {}

  const update = (key, value) => {
    if (!setSettings) return
    const patch = { [key]: value }
    if (key === 'businessName') patch.legalName = value
    setSettings('business', patch)
  }

  const save = () => alert('Business settings saved.')

  const logoUrl = b.logo || b.logoUrl || ''
  const businessName = b.businessName ?? b.legalName ?? 'Ultrakey IT Solutions Private Limited'
  const address = b.address ?? ''
  const extraBusinessInfo = b.extraBusinessInfo ?? (b.taxId ? `<br><b>GST No:</b> ${b.taxId}` : '')
  const website = b.website ?? 'https://ultrakeyit.com'

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Business</h1>
      <div className="bg-white rounded-lg shadow border border-slate-200 p-6 space-y-6">
        <h3 className="text-lg font-bold text-slate-800">Business Settings</h3>
        <InfoBox>All of the Business Details below will be displayed on the Quotes & Invoices.</InfoBox>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Logo</label>
          <div className="flex gap-2 flex-wrap">
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => update('logo', e.target.value)}
              placeholder="https://example.com/logo.png"
              className="flex-1 min-w-[200px] border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files[0]
                if (file) {
                  const reader = new FileReader()
                  reader.onload = (event) => {
                    update('logo', event.target.result)
                  }
                  reader.readAsDataURL(file)
                }
              }}
              className="hidden"
              id="logo-upload"
            />
            <label
              htmlFor="logo-upload"
              className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 text-sm font-medium cursor-pointer flex items-center"
            >
              Add or Upload File
            </label>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Logo of your business. Upload an image or provide a URL.
          </p>
          {logoUrl && (
            <div className="mt-3 p-4 border border-slate-200 rounded-lg bg-slate-50 inline-block relative group">
              <img
                src={logoUrl}
                alt="Business logo"
                className="max-h-20 max-w-[200px] object-contain"
                onError={(e) => {
                  e.target.style.display = 'none'
                }}
              />
              <button
                type="button"
                onClick={() => update('logo', '')}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                title="Remove logo"
              >
                ×
              </button>
            </div>
          )}
          {!logoUrl && (
            <div className="mt-3 p-6 border border-dashed border-slate-300 rounded-lg bg-slate-50 inline-flex items-center justify-center min-w-[200px] min-h-[80px] text-slate-400 text-sm">
              Logo preview
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Business Name</label>
          <input
            type="text"
            value={businessName}
            onChange={(e) => update('legalName', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="e.g. Ultrakey IT Solutions Private Limited"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
          <textarea
            value={address}
            onChange={(e) => update('address', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 min-h-[120px] text-sm transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="e.g. Flat No. 204, 2nd Floor, Cyber Residency, Gachibowli, Hyderabad, Telangana, India-500032"
            rows={5}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
            <input
              type="text"
              value={b.city || ''}
              onChange={(e) => update('city', e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
              placeholder=""
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">State</label>
            <input
              type="text"
              value={b.state || ''}
              onChange={(e) => update('state', e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
              placeholder=""
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">ZIP Code</label>
            <input
              type="text"
              value={b.zip || ''}
              onChange={(e) => update('zip', e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
              placeholder=""
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Country</label>
            <input
              type="text"
              value={b.country || ''}
              onChange={(e) => update('country', e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
              placeholder=""
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
            <input
              type="tel"
              value={b.phone || ''}
              onChange={(e) => update('phone', e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
              placeholder=""
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={b.email || ''}
              onChange={(e) => update('email', e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
              placeholder=""
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Website</label>
          <input
            type="url"
            value={b.website || ''}
            onChange={(e) => update('website', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            placeholder=""
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Tax ID</label>
          <input
            type="text"
            value={b.taxId || ''}
            onChange={(e) => update('taxId', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            placeholder=""
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Extra Business Info</label>
          <textarea
            value={b.extraBusinessInfo || ''}
            onChange={(e) => update('extraBusinessInfo', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 min-h-[80px] font-mono text-sm"
            placeholder=""
            rows={3}
          />
          <p className="mt-1 text-xs text-slate-500">
            Extra business info such as Business Number, phone number or email address. Basic HTML is allowed.
          </p>
        </div>

        <div className="flex justify-start pt-4">
          <button
            type="button"
            onClick={save}
            className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}
