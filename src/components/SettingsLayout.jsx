import { NavLink, Outlet, useLocation } from 'react-router-dom'

const SETTINGS_TABS = [
  { to: '/settings/general', label: 'General' },
  { to: '/settings/business', label: 'Business' },
  { to: '/settings/quotation', label: 'Quotes' },
  { to: '/settings/invoices', label: 'Invoices' },
  { to: '/settings/mail', label: 'Mail Template' },
  { to: '/settings/payments', label: 'Payments' },
  { to: '/settings/tax', label: 'Tax' },
  { to: '/settings/emails', label: 'Emails' },
  { to: '/settings/pdf', label: 'PDF' },
  { to: '/settings/translate', label: 'Translate' },
  { to: '/settings/extras', label: 'Extras' },
  { to: '/settings/licenses', label: 'Licenses' },
  { to: '/settings/backup', label: 'Backup' }
]

const SECTION_TITLES = {
  '/settings/general': 'General',
  '/settings/business': 'Business',
  '/settings/quotation': 'Quotation',
  '/settings/invoices': 'Invoices',
  '/settings/mail': 'Mail Template',
  '/settings/payments': 'Payments',
  '/settings/tax': 'Tax',
  '/settings/emails': 'Emails',
  '/settings/pdf': 'PDF',
  '/settings/translate': 'Translate',
  '/settings/extras': 'Extras',
  '/settings/licenses': 'Licenses',
  '/settings/backup': 'Backup',
}

export default function SettingsLayout() {
  const location = useLocation()
  const pathname = location.pathname
  const sectionTitle = SECTION_TITLES[pathname] || 'Settings'

  return (
    <div className="max-w-4xl">
      <h2 className="text-xl font-bold text-slate-800 mb-4">{sectionTitle}</h2>

      <div className="flex flex-wrap gap-1 border-b border-slate-300 pb-2 mb-6">
        {SETTINGS_TABS.map(({ to, label }) =>
          to ? (
            <NavLink
              key={label}
              to={to}
              className={({ isActive }) =>
                `px-3 py-2 rounded-t text-sm font-medium ${isActive ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`
              }
            >
              {label}
            </NavLink>
          ) : (
            <span
              key={label}
              className="px-3 py-2 rounded-t text-sm font-medium bg-slate-200 text-slate-500 cursor-default"
            >
              {label}
            </span>
          )
        )}
      </div>

      <Outlet />
    </div>
  )
}
