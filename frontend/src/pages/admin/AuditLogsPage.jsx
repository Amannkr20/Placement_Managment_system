import { useState, useEffect } from 'react'
import { History, Filter, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Table from '../../components/common/Table'
import Modal from '../../components/common/Modal'
import api from '../../services/api'
import { formatDate } from '../../utils/formatters'

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [tableFilter, setTableFilter] = useState('')
  const [actionFilter, setActionFilter] = useState('')

  const [activeLog, setActiveLog] = useState(null)

  const fetchLogs = async () => {
    setLoading(true)
    try {
      const res = await api.get('/audit-logs', {
        params: {
          table_name: tableFilter || undefined,
          action: actionFilter || undefined,
        },
      })
      const data = res.data?.data?.logs || res.data?.data || res.data || []
      setLogs(data)
    } catch {
      toast.error('Failed to load audit logs.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [tableFilter, actionFilter])

  const actionBadge = {
    INSERT: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    UPDATE: 'bg-blue-50 text-blue-700 border-blue-200',
    DELETE: 'bg-rose-50 text-rose-700 border-rose-200',
    BULK_INSERT: 'bg-purple-50 text-purple-700 border-purple-200',
    LOGIN: 'bg-slate-100 text-slate-700 border-slate-200',
  }

  const columns = [
    {
      key: 'performed_at',
      label: 'Timestamp',
      render: (val) => <span className="text-xs font-mono text-slate-600">{formatDate(val)}</span>,
    },
    {
      key: 'action',
      label: 'Action',
      render: (val) => (
        <span
          className={`px-2 py-0.5 text-xs font-semibold rounded-full border ${
            actionBadge[val] || 'bg-slate-50 text-slate-600 border-slate-200'
          }`}
        >
          {val}
        </span>
      ),
    },
    {
      key: 'table_name',
      label: 'Database Table',
      render: (val) => <span className="font-mono text-xs font-medium text-slate-800">{val}</span>,
    },
    {
      key: 'record_id',
      label: 'Record ID',
      render: (val) => <span className="text-xs text-slate-500 font-mono">{val || '—'}</span>,
    },
    {
      key: 'performed_by_email',
      label: 'Triggered By',
      render: (val) => <span className="text-xs text-slate-600">{val || 'System Trigger'}</span>,
    },
    {
      key: 'actions',
      label: 'Payload',
      render: (_, row) => (
        <button
          onClick={() => setActiveLog(row)}
          className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium"
        >
          <Eye size={13} /> View Diff
        </button>
      ),
    },
  ]

  return (
    <DashboardLayout title="System Audit Logs & Database Triggers">
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Database Change Journal</h3>
            <p className="text-xs text-slate-500">Immutable audit records written automatically via MySQL triggers</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
            >
              <option value="">All Actions</option>
              <option value="INSERT">INSERT</option>
              <option value="UPDATE">UPDATE</option>
              <option value="DELETE">DELETE</option>
              <option value="BULK_INSERT">BULK_INSERT</option>
              <option value="LOGIN">LOGIN</option>
            </select>

            <select
              value={tableFilter}
              onChange={(e) => setTableFilter(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
            >
              <option value="">All Tables</option>
              <option value="students">students</option>
              <option value="applications">applications</option>
              <option value="companies">companies</option>
              <option value="job_openings">job_openings</option>
              <option value="placement_records">placement_records</option>
              <option value="users">users</option>
            </select>
          </div>
        </div>

        <Table columns={columns} data={logs} loading={loading} />

        {/* View Diff Modal */}
        <Modal
          isOpen={Boolean(activeLog)}
          onClose={() => setActiveLog(null)}
          title={`Audit Snapshot: ${activeLog?.action} on [${activeLog?.table_name}]`}
          size="lg"
        >
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Previous Values (OLD)</p>
              <pre className="p-3 bg-slate-50 border rounded-lg text-xs font-mono text-slate-700 overflow-x-auto max-h-48">
                {activeLog?.old_values
                  ? JSON.stringify(
                      typeof activeLog.old_values === 'string'
                        ? JSON.parse(activeLog.old_values)
                        : activeLog.old_values,
                      null,
                      2
                    )
                  : 'null (None)'}
              </pre>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">New Values (NEW)</p>
              <pre className="p-3 bg-slate-50 border rounded-lg text-xs font-mono text-emerald-700 overflow-x-auto max-h-48">
                {activeLog?.new_values
                  ? JSON.stringify(
                      typeof activeLog.new_values === 'string'
                        ? JSON.parse(activeLog.new_values)
                        : activeLog.new_values,
                      null,
                      2
                    )
                  : 'null (None)'}
              </pre>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                onClick={() => setActiveLog(null)}
                className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  )
}

