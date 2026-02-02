import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Pagination from '../components/Pagination'
import { downloadQuotePdf } from '../utils/pdf'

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

function getQuoteStatus(q) {
  const validUntil = q.validityDate ? new Date(q.validityDate) : null
  if (validUntil && validUntil < new Date()) return 'Expired'
  return q.status || 'Sent'
}

export default function Quotes() {
  const app = useApp()
  const quotes = app?.quotes ?? []
  const clients = app?.clients ?? []
  const settings = app?.settings ?? {}
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('all')
  const [clientFilter, setClientFilter] = useState('')
  const [search, setSearch] = useState('')
  const [bulkAction, setBulkAction] = useState('')
  const [processingId, setProcessingId] = useState(null)

  const filtered = useMemo(() => {
    if (!Array.isArray(quotes)) return []
    let list = quotes.map((q) => ({ ...q, _status: getQuoteStatus(q) }))
    if (statusFilter !== 'all') list = list.filter((q) => q._status.toLowerCase() === statusFilter)
    if (clientFilter) list = list.filter((q) => q.clientId === clientFilter)
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter((quote) => {
        const client = Array.isArray(clients) ? clients.find((c) => c.id === quote.clientId) : null
        const name = (client?.name || '').toLowerCase()
        const email = (client?.email || '').toLowerCase()
        const num = (quote.number || '').toLowerCase()
        return name.includes(q) || email.includes(q) || num.includes(q)
      })
    }
    return list
  }, [quotes, statusFilter, clientFilter, search, clients])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const start = (page - 1) * PER_PAGE
  const list = useMemo(() => filtered.slice(start, start + PER_PAGE), [filtered, start])

  const counts = useMemo(() => {
    if (!Array.isArray(quotes)) return { all: 0 }
    const statusCounts = {}
    quotes.forEach((q) => {
      const s = getQuoteStatus(q)
      statusCounts[s] = (statusCounts[s] || 0) + 1
    })
    return { all: quotes.length, ...statusCounts }
  }, [quotes])

  const getClient = (clientId) => Array.isArray(clients) ? clients.find((c) => c.id === clientId) : null
  const getClientName = (clientId) => getClient(clientId)?.name || '—'
  const getClientEmail = (clientId) => getClient(clientId)?.email || ''

  const handleDownload = (quote) => {
    const client = getClient(quote.clientId)
    downloadQuotePdf(quote, client, settings)
  }

  const handleSendEmail = () => {
    alert('Email functionality not implemented in offline mode.')
  }

  const handleExportCsv = () => {
    if (!Array.isArray(filtered) || filtered.length === 0) {
      alert('No quotes to export')
      return
    }
    const headers = ['Number', 'Client', 'Email', 'Status', 'Created', 'Valid Until', 'Total']
    const rows = filtered.map((q) => {
      const c = getClient(q.clientId)
      return [
        q.number,
        c?.name || '—',
        c?.email || '—',
        getQuoteStatus(q),
        formatDate(q.date),
        formatDate(q.validityDate),
        q.total != null ? q.total : '',
      ]
    })
    const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `quotes-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const currencySymbol = settings?.payments?.currencySymbol ?? '₹'

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">14. Quotes Display Example and Make Sure add pagination in the Bottom Right</h1>

      {/* Status filters */}
      <div className="flex flex-wrap gap-2 mb-3 border-b border-slate-200 pb-3">
        {['all', 'published', 'accepted', 'cancelled', 'declined', 'draft', 'expired', 'sent'].map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => { setStatusFilter(key); setPage(1) }}
            className={`px-3 py-1.5 rounded text-sm font-medium capitalize ${statusFilter === key ? 'bg-slate-200 text-slate-800 border border-slate-300' : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'}`}
          >
            {key === 'all' ? 'All' : key} ({key === 'all' ? quotes.length : (counts[key] || 0)})
          </button>
        ))}
      </div>

      {/* Action and filter bar */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <select value={bulkAction} onChange={(e) => setBulkAction(e.target.value)} className="border border-slate-300 rounded px-2 py-1.5 text-sm bg-white">
          <option value="">Bulk actions</option>
          <option value="delete">Delete</option>
        </select>
        <button type="button" className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded text-sm hover:bg-slate-300">Apply</button>
        <select className="border border-slate-300 rounded px-2 py-1.5 text-sm bg-white"><option>All dates</option></select>
        <select value={clientFilter} onChange={(e) => { setClientFilter(e.target.value); setPage(1) }} className="border border-slate-300 rounded px-2 py-1.5 text-sm bg-white">
          <option value="">Choose client</option>
          {Array.isArray(clients) && clients.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select className="border border-slate-300 rounded px-2 py-1.5 text-sm bg-white"><option>View all statuses</option></select>
        <button type="button" className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded text-sm hover:bg-slate-300">Filter</button>
        <button type="button" onClick={handleExportCsv} className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded text-sm hover:bg-slate-300">Export as CSV</button>
        <div className="flex-1" />
        <input
          type="text"
          placeholder="Search quotes"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && setPage(1)}
          className="border border-slate-300 rounded px-2 py-1.5 text-sm w-48"
        />
        <Link to="/quotes/new" className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 font-medium text-sm">Add New Quote</Link>
      </div>

      <div className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No quotes match. <Link to="/quotes/new" className="text-blue-600 hover:underline">Add New Quote</Link> to get started.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-3 py-2 w-8"><input type="checkbox" className="rounded" /></th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Title</th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Number</th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Client</th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Statuses</th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Created</th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Total</th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Actions</th>
                    <th className="text-left px-3 py-2 text-sm font-medium text-slate-700">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((q) => {
                    const status = q._status || getQuoteStatus(q)
                    const title = q.title || `${getClientName(q.clientId)} – ${q.number}`
                    return (
                      <tr key={q.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="px-3 py-2"><input type="checkbox" className="rounded" /></td>
                        <td className="px-3 py-2">
                          <Link to="#" className="text-blue-600 hover:underline text-sm font-medium">{title}</Link>
                        </td>
                        <td className="px-3 py-2 text-sm text-slate-700">{q.number}</td>
                        <td className="px-3 py-2">
                          <div className="text-sm">
                            <div className="font-medium text-slate-800">{getClientName(q.clientId)}</div>
                            {getClientEmail(q.clientId) && <div className="text-slate-500 text-xs">{getClientEmail(q.clientId)}</div>}
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${status === 'Expired' ? 'bg-orange-100 text-orange-800 border border-orange-200' : 'bg-slate-100 text-slate-700 border border-slate-300'}`}>
                            {status}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-sm text-slate-600">
                          {formatDate(q.date)} Valid {formatDate(q.validityDate)}
                        </td>
                        <td className="px-3 py-2 text-sm text-slate-800">
                          Total: {currencySymbol}{q.total != null ? Number(q.total).toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '0.00'}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={() => handleDownload(q)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Download PDF">📄</button>
                            <button type="button" onClick={handleSendEmail} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Email">✉</button>
                          </div>
                        </td>
                        <td className="px-3 py-2 text-sm text-slate-600">
                          Published {formatDateTime(q.createdAt || q.date)}
                        </td>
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
