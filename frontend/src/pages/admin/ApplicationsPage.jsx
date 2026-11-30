import { useState, useEffect } from 'react'
import { History, CheckCircle, Clock, XCircle, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Table from '../../components/common/Table'
import Modal from '../../components/common/Modal'
import Badge from '../../components/common/Badge'
import { applicationService } from '../../services/applicationService'
import { formatDate } from '../../utils/formatters'

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')

  // Status Change Modal
  const [selectedApp, setSelectedApp] = useState(null)
  const [newStatus, setNewStatus] = useState('')
  const [remarks, setRemarks] = useState('')

  // History Modal
  const [historyApp, setHistoryApp] = useState(null)
  const [historyLogs, setHistoryLogs] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)

  const fetchApplications = async () => {
    setLoading(true)
    try {
      const res = await applicationService.getAll({
        status: statusFilter || undefined,
      })
      setApplications(res.data?.data || res.data || [])
    } catch {
      toast.error('Failed to load applications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApplications()
  }, [statusFilter])

  const handleUpdateStatus = async (e) => {
    e.preventDefault()
    if (!newStatus) return

    try {
      await applicationService.updateStatus(selectedApp.id, newStatus, remarks)
      toast.success(`Application updated to ${newStatus}.`)
      setSelectedApp(null)
      setRemarks('')
      fetchApplications()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update application status.')
    }
  }

  const openHistory = async (app) => {
    setHistoryApp(app)
    setHistoryLoading(true)
    try {
      const res = await applicationService.getHistory(app.id)
      setHistoryLogs(res.data?.data || res.data || [])
    } catch {
      toast.error('Failed to load application history.')
    } finally {
      setHistoryLoading(false)
    }
  }

  const columns = [
    {
      key: 'student_name',
      label: 'Student',
      render: (val, row) => (
        <div>
          <p className="font-semibold text-slate-900">{val}</p>
          <p className="text-xs text-slate-400">{row.enrollment_number}</p>
        </div>
      ),
    },
    { key: 'department_name', label: 'Department' },
    {
      key: 'job_title',
      label: 'Applied Job',
      render: (val, row) => (
        <div>
          <p className="font-medium text-slate-800">{val}</p>
          <p className="text-xs text-slate-500">{row.company_name}</p>
        </div>
      ),
    },
    {
      key: 'applied_at',
      label: 'Applied On',
      render: (val) => <span className="text-xs text-slate-600">{formatDate(val)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (val) => <Badge status={val} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSelectedApp(row)
              setNewStatus(row.status)
            }}
            className="px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 transition"
          >
            Update
          </button>
          <button
            onClick={() => openHistory(row)}
            className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded transition"
            title="View Status History"
          >
            <History size={16} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <DashboardLayout title="Student Applications Management">
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Recruitment Pipeline</h3>
            <p className="text-xs text-slate-500">Track and advance candidate interview stages</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
            >
              <option value="">All Statuses</option>
              <option value="applied">Applied</option>
              <option value="interview_scheduled">Interview Scheduled</option>
              <option value="selected">Selected</option>
              <option value="rejected">Rejected</option>
              <option value="withdrawn">Withdrawn</option>
            </select>
          </div>
        </div>

        <Table columns={columns} data={applications} loading={loading} />

        {/* Update Status Modal */}
        <Modal
          isOpen={Boolean(selectedApp)}
          onClose={() => setSelectedApp(null)}
          title={`Update Application: ${selectedApp?.student_name}`}
        >
          <form onSubmit={handleUpdateStatus} className="space-y-4">
            <div>
              <p className="text-xs text-slate-500 mb-2">
                Job: <strong className="text-slate-700">{selectedApp?.job_title}</strong> at{' '}
                <strong className="text-slate-700">{selectedApp?.company_name}</strong>
              </p>
              <label className="block text-xs font-semibold text-slate-700 mb-1">New Pipeline Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value="applied">Applied (Reviewing)</option>
                <option value="interview_scheduled">Interview Scheduled</option>
                <option value="selected">Selected (Hired)</option>
                <option value="rejected">Rejected</option>
                <option value="withdrawn">Withdrawn</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Officer Remarks / Feedback</label>
              <textarea
                rows={3}
                placeholder="e.g. Cleared technical round, scheduled for HR discussion..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Save Status
              </button>
            </div>
          </form>
        </Modal>

        {/* History Modal */}
        <Modal
          isOpen={Boolean(historyApp)}
          onClose={() => setHistoryApp(null)}
          title={`Application Status History: ${historyApp?.student_name}`}
        >
          {historyLoading ? (
            <p className="text-sm text-slate-500 py-4 text-center">Loading audit history...</p>
          ) : historyLogs.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">No previous history entries recorded.</p>
          ) : (
            <div className="space-y-4 py-2 max-h-80 overflow-y-auto">
              {historyLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="h-2 w-2 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-800 capitalize">
                        {log.old_status ? `${log.old_status} ➔ ${log.new_status}` : log.new_status}
                      </p>
                      <span className="text-xs text-slate-400">{formatDate(log.changed_at)}</span>
                    </div>
                    {log.remarks && <p className="text-xs text-slate-600 mt-1 italic">"{log.remarks}"</p>}
                    {log.changed_by_email && (
                      <p className="text-[11px] text-slate-400 mt-0.5">By: {log.changed_by_email}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="flex justify-end pt-4 border-t border-slate-100 mt-4">
            <button
              onClick={() => setHistoryApp(null)}
              className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
            >
              Close
            </button>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  )
}

