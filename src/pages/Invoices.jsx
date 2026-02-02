import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Pagination from '../components/Pagination'
import { downloadInvoicePdf } from '../utils/pdf'

const PER_PAGE = 10

function formatDate(d) {
  if (!d) return '—'
  const date = new Date(d)
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function formatDateTime(d) {
  if (!d) return '—'
  const date = new Date(d)
  return date.toLocaleString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function isOverdue(inv) {
  if (inv.status === 'paid') return false
  if (!inv.dueDate) return false
  return new Date(inv.dueDate) < new Date()
}

export default function Invoices() {
  const app = useApp()
  const invoices = app?.invoices ?? []
  const clients = app?.clients ?? []
  const settings = app?.settings ?? {}
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('all')
  const [clientFilter, setClientFilter] = useState('')
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('all')
  const [selectedIds, setSelectedIds] = useState([])
  const [bulkAction, setBulkAction] = useState('')

  const filtered = useMemo(() => {
    if (!Array.isArray(invoices)) return []
    let list = invoices.map((inv) => ({ ...inv, _overdue: isOverdue(inv) }))
    if (statusFilter === 'overdue') list = list.filter((i) => i._overdue)
    else if (statusFilter === 'paid') list = list.filter((i) => i.status === 'paid')
    else if (statusFilter === 'unpaid') list = list.filter((i) => i.status !== 'paid' && !i._overdue)
    else if (statusFilter === 'draft') list = list.filter((i) => i.status === 'draft')
    else if (statusFilter === 'cancelled') list = list.filter((i) => i.status === 'cancelled')
    else if (statusFilter === 'published') list = list
    if (clientFilter) list = list.filter((i) => i.clientId === clientFilter)
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter((inv) => {
        const client = clients.find((c) => c.id === inv.clientId)
        const name = (client?.name || '').toLowerCase()
        const email = (client?.email || '').toLowerCase()
        const num = (inv.number || '').toLowerCase()
        return name.includes(q) || email.includes(q) || num.includes(q)
      })
    }
    return list
  }, [invoices, statusFilter, clientFilter, search, clients])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const start = (page - 1) * PER_PAGE
  const list = useMemo(() => filtered.slice(start, start + PER_PAGE), [filtered, start])

  const counts = useMemo(() => {
    if (!Array.isArray(invoices)) return { all: 0, published: 0, overdue: 0, paid: 0, unpaid: 0, draft: 0, cancelled: 0 }
    const all = invoices.length
    const paid = invoices.filter((i) => i.status === 'paid').length
    const overdue = invoices.filter((i) => isOverdue(i)).length
    const unpaid = invoices.filter((i) => i.status !== 'paid' && !isOverdue(i)).length
    const draft = invoices.filter((i) => i.status === 'draft').length
    const cancelled = invoices.filter((i) => i.status === 'cancelled').length
    return { all, published: all, overdue, paid, unpaid, draft, cancelled }
  }, [invoices])

  const getClient = (clientId) => Array.isArray(clients) ? clients.find((c) => c.id === clientId) : null
  const getClientName = (clientId) => getClient(clientId)?.name || '—'
  const getClientEmail = (clientId) => getClient(clientId)?.email || ''

  const handleDownload = (inv) => {
    const client = getClient(inv.clientId)
    downloadInvoicePdf(inv, client, settings)
  }

  const handleSendEmail = (inv) => {
    if (!confirm(`Email this invoice to ${getClientName(inv.clientId)}?`)) return
    alert('Email functionality not implemented in offline mode.')
  }

  const handleRecordPayment = (inv) => {
    alert('Use Record Payment from the invoice actions when implemented.')
  }

  const handleExportCsv = () => {
    if (!Array.isArray(filtered) || filtered.length === 0) {
      alert('No invoices to export')
      return
    }
    const headers = ['Number', 'Client', 'Email', 'Status', 'Created', 'Due', 'Total']
    const rows = filtered.map((inv) => {
      const c = getClient(inv.clientId)
      const status = isOverdue(inv) ? 'Overdue' : (inv.status === 'paid' ? 'Paid' : 'Unpaid')
      return [
        inv.number,
        c?.name || '—',
        c?.email || '—',
        status,
        formatDate(inv.date),
        formatDate(inv.dueDate),
        inv.total != null ? inv.total : '',
      ]
    })
    const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `invoices-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const currencySymbol = settings?.payments?.currencySymbol ?? '₹'

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">13. Invoices Display Example and Make Sure add pagination in the Bottom Right</h1>

      {/* Status filters */}
      <div className="flex flex-wrap gap-2 mb-3 border-b border-slate-200 pb-3">
        {[
          { key: 'all', label: 'All', count: counts.all },
          { key: 'published', label: 'Published', count: counts.published },
          { key: 'cancelled', label: 'Cancelled', count: counts.cancelled },
          { key: 'draft', label: 'Draft', count: counts.draft },
          { key: 'overdue', label: 'Overdue', count: counts.overdue },
          { key: 'paid', label: 'Paid', count: counts.paid },
          { key: 'unpaid', label: 'Unpaid', count: counts.unpaid },
        ].map(({ key, label, count }) => (
          <button
            key={key}
            type="button"
            onClick={() => { setStatusFilter(key); setPage(1) }}
            className={`px-3 py-1.5 rounded text-sm font-medium ${statusFilter === key
              ? key === 'overdue'
                ? 'bg-red-100 text-orange-800 border border-orange-200'
                : key === 'paid'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-slate-200 text-slate-800 border border-slate-300'
              : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
              }`}
          >
            {label} ({count})
          </button>
        ))}
      </div>

      {/* Action and filter bar */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <select
          value={bulkAction}
          onChange={(e) => setBulkAction(e.target.value)}
          className="border border-slate-300 rounded px-2 py-1.5 text-sm bg-white"
        >
          <option value="">Bulk actions</option>
          <option value="delete">Delete</option>
          <option value="mark_paid">Mark as Paid</option>
        </select>
        <button type="button" className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded text-sm hover:bg-slate-300">Apply</button>
        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="border border-slate-300 rounded px-2 py-1.5 text-sm bg-white"
        >
          <option value="all">All dates</option>
        </select>
        <select
          value={clientFilter}
          onChange={(e) => { setClientFilter(e.target.value); setPage(1) }}
          className="border border-slate-300 rounded px-2 py-1.5 text-sm bg-white"
        >
          <option value="">Choose client</option>
          {Array.isArray(clients) && clients.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select className="border border-slate-300 rounded px-2 py-1.5 text-sm bg-white">
          <option>View all statuses</option>
        </select>
        <button type="button" className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded text-sm hover:bg-slate-300">Filter</button>
        <button type="button" onClick={handleExportCsv} className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded text-sm hover:bg-slate-300">Export as CSV</button>
        <div className="flex-1" />
        <input
          type="text"
          placeholder="Search invoices"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && setPage(1)}
          className="border border-slate-300 rounded px-2 py-1.5 text-sm w-48"
        />
        <Link to="/invoices/new" className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 font-medium text-sm">Add New Invoice</Link>
      </div>

      <div className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No invoices match. <Link to="/invoices/new" className="text-blue-600 hover:underline">Add New Invoice</Link> to get started.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-3 py-2 w-8">
                      <input type="checkbox" className="rounded" />
                    </th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Title</th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Number</th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Client</th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Statuses</th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Created</th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Total</th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Actions</th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Date</th>
                    <th className="text-left px-3 py-2 w-10 text-sm font-medium text-slate-700">Stats</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((inv) => {
                    const client = getClient(inv.clientId)
                    const overdue = inv._overdue
                    const statusLabel = overdue ? 'Overdue' : (inv.status === 'paid' ? 'Paid' : 'Unpaid')
                    const title = inv.title || `${getClientName(inv.clientId)} – ${inv.number}`
                    return (
                      <tr key={inv.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="px-3 py-2">
                          <input type="checkbox" className="rounded" />
                        </td>
                        <td className="px-3 py-2">
                          <Link to="#" className="text-blue-600 hover:underline text-sm font-medium">{title}</Link>
                        </td>
                        <td className="px-3 py-2 text-sm text-slate-700">{inv.number}</td>
                        <td className="px-3 py-2">
                          <div className="text-sm">
                            <div className="font-medium text-slate-800">{getClientName(inv.clientId)}</div>
                            {getClientEmail(inv.clientId) && (
                              <div className="text-slate-500 text-xs">{getClientEmail(inv.clientId)}</div>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${overdue
                              ? 'bg-orange-100 text-orange-800 border border-orange-200'
                              : inv.status === 'paid'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-slate-100 text-slate-700 border border-slate-300'
                              }`}
                          >
                            {statusLabel}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-sm text-slate-600">
                          <span title="Created">{formatDate(inv.date)}</span>
                          {inv.dueDate && <div className="text-xs text-slate-500">Due: {formatDate(inv.dueDate)}</div>}
                        </td>
                        <td className="px-3 py-2 text-sm text-slate-800">
                          {currencySymbol}{inv.total != null ? Number(inv.total).toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '0.00'}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={() => handleDownload(inv)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Download PDF">📄</button>
                            <button type="button" onClick={() => handleSendEmail(inv)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Email">✉</button>
                            {inv.status !== 'paid' && (
                              <button type="button" onClick={() => handleRecordPayment(inv)} className="p-1 text-emerald-600 hover:bg-emerald-50 rounded text-xs" title="Record Payment">💰</button>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2 text-sm text-slate-600">
                          Published {formatDateTime(inv.createdAt || inv.date)}
                        </td>
                        <td className="px-3 py-2"><span className="text-slate-400" title="Stats">📊</span></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination at bottom right */}
            <div className="px-4 py-3 border-t border-slate-200 flex justify-end">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                totalItems={filtered.length}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
