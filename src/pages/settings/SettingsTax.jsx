import { useApp } from '../../context/AppContext'
import InfoBox from '../../components/InfoBox'

export default function SettingsTax() {
  const { settings, setSettings } = useApp()
  const t = settings.tax || {}

  const update = (key, value) => setSettings('tax', { [key]: value })

  const rate = Number(t.rate ?? 0)

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">7. Settings → Tax</h1>
      <div className="bg-white rounded-lg shadow border border-slate-200 p-6 space-y-6">
        <h3 className="text-lg font-bold text-slate-800">Tax Settings</h3>
        <InfoBox>Here you will find all Tax-related settings.</InfoBox>

        {/* Prices entered with tax */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Prices entered with tax</label>
          <div className="space-y-2 ml-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="inclusive"
                value="yes"
                checked={!!t.inclusive}
                onChange={() => update('inclusive', true)}
              />
              Yes, I will enter prices inclusive of tax
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="inclusive"
                value="no"
                checked={!t.inclusive}
                onChange={() => update('inclusive', false)}
              />
              No, I will enter prices exclusive of tax
            </label>
          </div>
        </div>
        {/* Tax percentage */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Tax Percentage</label>
          <input
            type="number"
            value={rate}
            onChange={(e) => update('rate', Number(e.target.value) || 0)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
          />
          <p className="text-xs text-slate-500 mt-1">Default tax percentage. Set to 0 or leave blank for no tax.</p>
        </div>

        {/* Tax name */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Tax Name</label>
          <input
            type="text"
            value={t.label || 'GST'}
            onChange={(e) => update('label', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>
        <button
          onClick={() => alert('Tax settings saved.')}
          className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
        >
          Save
        </button>
      </div>
    </div>
  )
}
