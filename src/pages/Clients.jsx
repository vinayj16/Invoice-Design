import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function Clients() {
  const app = useApp()
  const clients = app?.clients ?? []

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Clients</h1>
        <Link
          to="/clients/new"
          className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
        >
          Add New Client
        </Link>
      </div>
      <div className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden">
        {!Array.isArray(clients) || clients.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No clients yet. <Link to="/clients/new" className="text-teal-600 hover:underline">Add one</Link>.
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-700">Name</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-700">Email</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-700">Phone</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-700">Address</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(clients) && clients.map((c) => (
                <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-800">{c.name || '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{c.email || '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{c.phone || '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{c.address || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
