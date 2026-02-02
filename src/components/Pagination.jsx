export default function Pagination({ currentPage, totalPages, totalItems, onPageChange }) {
  const perPage = totalPages > 0 ? Math.ceil((totalItems || 0) / totalPages) : 0
  const start = (currentPage - 1) * perPage + 1
  const end = Math.min(currentPage * perPage, totalItems || 0)
  const label = totalItems <= 0 ? '0 items' : `${totalItems} item${totalItems !== 1 ? 's' : ''}`

  if (totalPages <= 1 && totalItems <= perPage) {
    return (
      <div className="flex justify-end items-center gap-2 text-sm text-slate-600">
        <span>{label}</span>
      </div>
    )
  }

  return (
    <div className="flex justify-end items-center gap-3 flex-wrap">
      <span className="text-sm text-slate-600">{label}</span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={currentPage <= 1}
          className="p-1.5 rounded border border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 bg-white"
          title="First page"
        >
          ≪
        </button>
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="p-1.5 rounded border border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 bg-white"
          title="Previous"
        >
          ‹
        </button>
        <span className="px-2 text-sm text-slate-700 min-w-[4rem] text-center">
          {currentPage} of {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="p-1.5 rounded border border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 bg-white"
          title="Next"
        >
          ›
        </button>
        <button
          type="button"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage >= totalPages}
          className="p-1.5 rounded border border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 bg-white"
          title="Last page"
        >
          ≫
        </button>
      </div>
    </div>
  )
}
