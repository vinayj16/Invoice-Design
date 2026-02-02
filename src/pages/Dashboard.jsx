import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function Dashboard() {
  const app = useApp()
  const clients = Array.isArray(app?.clients) ? app.clients : []
  const invoices = Array.isArray(app?.invoices) ? app.invoices : []
  const quotes = Array.isArray(app?.quotes) ? app.quotes : []
  const unpaid = invoices.filter((i) => i.status === 'unpaid').length
  const paidCount = invoices.filter((i) => i.status === 'paid').length
  const revenue = invoices.filter((i) => i.status === 'paid').reduce((sum, i) => sum + (i.total || 0), 0)

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Link
          to="/clients"
          className="bg-white rounded-lg shadow p-4 border border-slate-200 hover:border-teal-500 transition"
        >
          <p className="text-slate-500 text-sm">Clients</p>
          <p className="text-2xl font-bold text-slate-800">{clients.length}</p>
        </Link>
        <Link
          to="/invoices"
          className="bg-white rounded-lg shadow p-4 border border-slate-200 hover:border-teal-500 transition"
        >
          <p className="text-slate-500 text-sm">Invoices</p>
          <p className="text-2xl font-bold text-slate-800">{invoices.length}</p>
        </Link>
        <div className="bg-white rounded-lg shadow p-4 border border-slate-200">
          <p className="text-slate-500 text-sm">Unpaid</p>
          <p className="text-2xl font-bold text-amber-600">{unpaid}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border border-slate-200">
          <p className="text-slate-500 text-sm">Paid Invoices</p>
          <p className="text-2xl font-bold text-emerald-600">{paidCount}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border border-slate-200">
          <p className="text-slate-500 text-sm">Total Revenue</p>
          <p className="text-2xl font-bold text-blue-600">₹{revenue.toLocaleString()}</p>
        </div>
        <Link
          to="/quotes"
          className="bg-white rounded-lg shadow p-4 border border-slate-200 hover:border-teal-500 transition"
        >
          <p className="text-slate-500 text-sm">Quotations</p>
          <p className="text-2xl font-bold text-slate-800">{quotes.length}</p>
        </Link>
      </div>
      <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-4">Quick actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/clients/new"
            className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
          >
            Add New Client
          </Link>
          <Link
            to="/invoices/new"
            className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
          >
            Add New Invoice
          </Link>
          <Link
            to="/quotes/new"
            className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
          >
            Add New Quote
          </Link>
          <Link
            to="/settings/general"
            className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
          >
            Settings
          </Link>
        </div>
      </div>
    </div>
  )
}
