import { NavLink, Outlet, useNavigate } from 'react-router-dom'

const nav = [
  { to: '/', label: 'Dashboard' },
  { to: '/clients', label: 'Clients' },
  { to: '/invoices', label: 'Invoices' },
  { to: '/quotes', label: 'Quotations' },
  { to: '/settings/general', label: 'Settings' },
]

export default function Layout() {
  const navigate = useNavigate()

  const handleLogoClick = () => {
    navigate('/')
    window.location.reload()
  }

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-700">
          <img 
            src="/logo.png" 
            alt="Ultrakey" 
            className="h-10 object-contain cursor-pointer hover:opacity-80 transition-opacity" 
            onClick={handleLogoClick}
            onError={(e) => { e.target.style.display = 'none' }} 
          />
          <p className="text-xs text-slate-400 mt-1">Invoice & Quotation</p>
        </div>
        <nav className="flex-1 overflow-y-auto p-2">
          {nav.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-md text-sm mb-1 ${isActive ? 'bg-teal-600 text-white' : 'hover:bg-slate-700 text-slate-400'}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
