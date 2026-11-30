export function formatDate(date) {
  if (!date) return '—'
  const d = new Date(date)
  if (isNaN(d)) return '—'
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatCurrency(lpa) {
  if (lpa === null || lpa === undefined || lpa === '') return '—'
  return `₹${parseFloat(lpa).toFixed(2)} LPA`
}

export function getStatusColor(status) {
  const map = {
    applied: 'bg-yellow-100 text-yellow-800',
    interview_scheduled: 'bg-blue-100 text-blue-800',
    selected: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    withdrawn: 'bg-slate-100 text-slate-600',
    published: 'bg-green-100 text-green-800',
    draft: 'bg-yellow-100 text-yellow-800',
    closed: 'bg-slate-100 text-slate-600',
    accepted: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    offered: 'bg-blue-100 text-blue-800',
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-slate-100 text-slate-600',
    verified: 'bg-green-100 text-green-800',
    unverified: 'bg-yellow-100 text-yellow-800',
    placed: 'bg-green-100 text-green-800',
    not_placed: 'bg-slate-100 text-slate-600',
    eligible: 'bg-blue-100 text-blue-800',
    ineligible: 'bg-red-100 text-red-700',
  }
  return map[status?.toLowerCase()] || 'bg-slate-100 text-slate-600'
}

export function truncate(text, length = 50) {
  if (!text) return ''
  return text.length > length ? text.slice(0, length) + '…' : text
}

export function formatDateTime(date) {
  if (!date) return '—'
  const d = new Date(date)
  if (isNaN(d)) return '—'
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
