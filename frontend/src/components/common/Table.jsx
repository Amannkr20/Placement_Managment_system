import { useState } from 'react'
import { ChevronUp, ChevronDown } from 'lucide-react'
import LoadingSpinner from './LoadingSpinner.jsx'
import EmptyState from './EmptyState.jsx'
import Pagination from './Pagination.jsx'
import { ROWS_PER_PAGE } from '../../utils/constants.js'

export default function Table({
  columns,
  data = [],
  loading = false,
  emptyTitle = 'No records found',
  emptyDescription = '',
  rowKey = 'id',
  pageSize = ROWS_PER_PAGE,
  serverSide = false,
  currentPage: externalPage,
  totalPages: externalTotal,
  onPageChange: externalOnPageChange,
}) {
  const [sortKey, setSortKey] = useState(null)
  const [sortDir, setSortDir] = useState('asc')
  const [page, setPage] = useState(1)

  const handleSort = (key) => {
    if (!key) return
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
    setPage(1)
  }

  let sorted = [...data]
  if (sortKey && !serverSide) {
    sorted.sort((a, b) => {
      const av = a[sortKey] ?? ''
      const bv = b[sortKey] ?? ''
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv), undefined, { numeric: true })
        : String(bv).localeCompare(String(av), undefined, { numeric: true })
    })
  }

  const usedPage = serverSide ? (externalPage || 1) : page
  const totalPages = serverSide
    ? (externalTotal || 1)
    : Math.max(1, Math.ceil(sorted.length / pageSize))

  const pageData = serverSide ? sorted : sorted.slice((usedPage - 1) * pageSize, usedPage * pageSize)

  const changePage = (p) => {
    if (serverSide) externalOnPageChange?.(p)
    else setPage(p)
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="w-full">
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 bg-white">
          <thead className="bg-slate-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key || col.header}
                  scope="col"
                  className={`px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap ${col.sortable !== false && col.key ? 'cursor-pointer select-none hover:text-slate-700' : ''}`}
                  onClick={() => col.sortable !== false && col.key && handleSort(col.key)}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {col.sortable !== false && col.key && (
                      <span className="flex flex-col">
                        <ChevronUp size={10} className={sortKey === col.key && sortDir === 'asc' ? 'text-blue-600' : 'text-slate-300'} />
                        <ChevronDown size={10} className={sortKey === col.key && sortDir === 'desc' ? 'text-blue-600' : 'text-slate-300'} />
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <EmptyState title={emptyTitle} description={emptyDescription} />
                </td>
              </tr>
            ) : (
              pageData.map((row, i) => (
                <tr key={row[rowKey] ?? i} className="hover:bg-slate-50 transition-colors">
                  {columns.map((col) => (
                    <td key={col.key || col.header} className="px-4 py-3 text-sm text-slate-700 whitespace-nowrap">
                      {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {pageData.length > 0 && (
        <div className="flex items-center justify-between mt-3 px-1">
          <p className="text-xs text-slate-500">
            {serverSide
              ? `Page ${usedPage} of ${totalPages}`
              : `Showing ${Math.min((usedPage - 1) * pageSize + 1, sorted.length)}–${Math.min(usedPage * pageSize, sorted.length)} of ${sorted.length}`}
          </p>
          <Pagination currentPage={usedPage} totalPages={totalPages} onPageChange={changePage} />
        </div>
      )}
    </div>
  )
}
