import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function ClientAdd() {
  const navigate = useNavigate()
  const app = useApp()
  const addClient = app?.addClient
  const clients = app?.clients ?? []
  const [saving, setSaving] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [source, setSource] = useState('new') // 'new' | 'existing'
  const [existingClientId, setExistingClientId] = useState('')
  const [form, setForm] = useState({
    name: '',
    email: '',
    username: '',
    password: '',
    phone: '',
    address: '',
    extraInfo: '',
    firstName: '',
    lastName: '',
    website: '',
    city: '',
    state: '',
    zip: '',
    country: '',
    taxId: '',
  })

  // Prefill from existing client when dropdown selection changes
  useEffect(() => {
    if (source !== 'existing' || !existingClientId) return
    const client = clients.find((c) => c.id === existingClientId)
    if (client) {
      setForm((prev) => ({
        ...prev,
        name: client.name || '',
        email: client.email || '',
        address: client.address || '',
        extraInfo: client.extraInfo || '',
        phone: client.phone || '',
        city: client.city || '',
        state: client.state || '',
        zip: client.zip || '',
        country: client.country || prev.country,
        taxId: client.taxId || '',
        firstName: client.firstName || '',
        lastName: client.lastName || '',
        website: client.website || '',
      }))
    }
  }, [source, existingClientId, clients])

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      alert('Business/Client Name is required.')
      return
    }
    if (source === 'existing' && !existingClientId) {
      alert('Please select an existing client.')
      return
    }

    try {
      setSaving(true)
      const payload = {
        name: form.name.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        address: form.address.trim() || undefined,
        city: form.city?.trim() || undefined,
        state: form.state?.trim() || undefined,
        zip: form.zip?.trim() || undefined,
        country: form.country?.trim() || undefined,
        taxId: form.taxId?.trim() || undefined,
      }
      if (form.extraInfo?.trim()) payload.extraInfo = form.extraInfo.trim()
      if (form.firstName?.trim()) payload.firstName = form.firstName.trim()
      if (form.lastName?.trim()) payload.lastName = form.lastName.trim()
      if (form.website?.trim()) payload.website = form.website.trim()
      addClient(payload)
      navigate('/clients')
    } catch (err) {
      alert('Failed to add client: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleClose = () => navigate('/clients')

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="fixed inset-0 bg-slate-900/50" onClick={handleClose} aria-hidden="true" />
        <div className="relative w-full max-w-2xl rounded-xl bg-white shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
            <h2 className="text-lg font-bold text-slate-800">Add New Client</h2>
            <button
              type="button"
              onClick={handleClose}
              className="rounded p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
              aria-label="Close"
            >
              <span className="text-xl leading-none">×</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="px-6 py-5">
            <p className="mb-5 text-sm text-slate-600">
              To create a new client, choose either an existing user to associate with the client, or create a new user.
              For help see our support page about <Link to="/clients" className="text-blue-600 underline hover:text-blue-800">Clients</Link>.
            </p>

            {/* Add new client from */}
            <div className="mb-5">
              <label className="mb-2 block text-sm font-medium text-slate-700">Add new client from:</label>
              <div className="flex gap-6">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="radio"
                    name="source"
                    checked={source === 'existing'}
                    onChange={() => setSource('existing')}
                    className="h-4 w-4 border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-slate-700">Existing User</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="radio"
                    name="source"
                    checked={source === 'new'}
                    onChange={() => setSource('new')}
                    className="h-4 w-4 border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-slate-700">Create New User</span>
                </label>
              </div>
            </div>

            {/* Existing User: dropdown + Business/Client Name, Address, Extra Info */}
            {source === 'existing' && (
              <div className="space-y-4">
                {clients.length === 0 && (
                  <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                    No existing clients yet. Use &quot;Create New User&quot; to add your first client, then you can copy from existing ones.
                  </p>
                )}
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Select Existing User <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={existingClientId}
                    onChange={(e) => setExistingClientId(e.target.value)}
                    disabled={saving}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-slate-50"
                  >
                    <option value="">Choose client</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name || c.email || c.id}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Business/Client Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    disabled={saving}
                    value={form.name}
                    onChange={(e) => update('name', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-50"
                    placeholder=""
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Address</label>
                  <textarea
                    disabled={saving}
                    value={form.address}
                    onChange={(e) => update('address', e.target.value)}
                    rows={3}
                    className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-50"
                    placeholder=""
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Extra Info</label>
                  <textarea
                    disabled={saving}
                    value={form.extraInfo}
                    onChange={(e) => update('extraInfo', e.target.value)}
                    rows={3}
                    className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-50"
                    placeholder=""
                  />
                </div>
              </div>
            )}

            {/* Create New User: full form */}
            {source === 'new' && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Business/Client Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    disabled={saving}
                    value={form.name}
                    onChange={(e) => update('name', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-50"
                    placeholder=""
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    E-mail <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    disabled={saving}
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-50"
                    placeholder="client@example.com"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Username</label>
                  <input
                    type="text"
                    disabled={saving}
                    value={form.username}
                    onChange={(e) => update('username', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-50"
                    placeholder="Username"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
                  <div className="flex gap-2">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      disabled={saving}
                      value={form.password}
                      onChange={(e) => update('password', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-50"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="shrink-0 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-blue-600 hover:bg-slate-100"
                    >
                      {showPassword ? 'Hide' : 'Show'} password
                    </button>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Address</label>
                  <textarea
                    disabled={saving}
                    value={form.address}
                    onChange={(e) => update('address', e.target.value)}
                    rows={3}
                    className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-50"
                    placeholder=""
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Extra Info</label>
                  <textarea
                    disabled={saving}
                    value={form.extraInfo}
                    onChange={(e) => update('extraInfo', e.target.value)}
                    rows={3}
                    className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-50"
                    placeholder=""
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">First Name</label>
                    <input
                      type="text"
                      disabled={saving}
                      value={form.firstName}
                      onChange={(e) => update('firstName', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-50"
                      placeholder="First name"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Last Name</label>
                    <input
                      type="text"
                      disabled={saving}
                      value={form.lastName}
                      onChange={(e) => update('lastName', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-50"
                      placeholder="Last name"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Website</label>
                  <input
                    type="url"
                    disabled={saving}
                    value={form.website}
                    onChange={(e) => update('website', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-50"
                    placeholder="https://example.com"
                  />
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end border-t border-slate-200 pt-5">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Adding...' : 'Add New Client'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
