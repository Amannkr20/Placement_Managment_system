import { getStatusColor } from '../../utils/formatters.js'

const labelMap = {
  applied: 'Applied',
  interview_scheduled: 'Interview Scheduled',
  selected: 'Selected',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
  published: 'Published',
  draft: 'Draft',
  closed: 'Closed',
  accepted: 'Accepted',
  pending: 'Pending',
  offered: 'Offered',
  active: 'Active',
  inactive: 'Inactive',
  verified: 'Verified',
  unverified: 'Unverified',
  placed: 'Placed',
  not_placed: 'Not Placed',
  eligible: 'Eligible',
  ineligible: 'Ineligible',
  true: 'Yes',
  false: 'No',
}

export default function Badge({ status, label }) {
  const key = String(status).toLowerCase()
  const color = getStatusColor(key)
  const text = label || labelMap[key] || status

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}
    >
      {text}
    </span>
  )
}
