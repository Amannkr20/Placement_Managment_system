import { useState, useEffect } from 'react'
import { History, XCircle, Award, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Table from '../../components/common/Table'
import Modal from '../../components/common/Modal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Badge from '../../components/common/Badge'
import { applicationService } from '../../services/applicationService'
import { placementService } from '../../services/placementService'
import { formatCurrency, formatDate } from '../../utils/formatters'

export default function StudentApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [placements, setPlacements] = useState([])
  const [loading, setLoading] = useState(true)

  // Withdraw State
  const [withdrawTarget, setWithdrawTarget] = useState(null)

  // History State
  const [historyApp, setHistoryApp] = useState(null)
  const [historyLogs, setHistoryLogs] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [appRes, placeRes] = await Promise.all([
        applicationService.getAll(),
        placementService.getAll(),
      ])
      setApplications(appRes.data?.data || appRes.data || [])
      setPlacements(placeRes.data?.data || placeRes.data || [])
    } catch {
      toast.error('Failed to load applications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleWithdraw = async () => {
    if (!withdrawTarget) return
    try {
      await applicationService.withdraw(withdrawTarget.id)
      toast.success('Application withdrawn.')
      setWithdrawTarget(null)
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to withdraw application.')
    }
  }

  const handleAcceptOffer = async (placementId) => {
    try {
      await placementService.acceptOffer(placementId)
      toast.success('Offer accepted! You are now marked as officially placed.')
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept offer.')
    }
  }

  const openHistory = async (app) => {
    setHistoryApp(app)
    setHistoryLoading(true)
    try {
      const res = await applicationService.getHistory(app.id)
      setHistoryLogs(res.data?.data || res.data || [])
    } catch {
      toast.error('Failed to load history.')
    } finally {
      setHistoryLoading(false)
    }
  }

  const columns = [
    {
      key: 'job_title',
      label: 'Job & Company',
      render: (val, row) => (
        <div>
          <p className="font-semibold text-slate-900">{val}</p>
          <p className="text-xs text-blue-600 font-medium">{row.company_name}</p>
        </div>
      ),
    },
    { key: 'location', label: 'Location', render: (val) => val || 'Campus' },
    {
      key: 'salary_lpa',
      label: 'Offered CTC',
      render: (val) => <span className="font-semibold text-emerald-700">{formatCurrency(val)}</span>,
    },
    {
      key: 'applied_at',
      label: 'Date Applied',
      render: (val) => <span className="text-xs text-slate-500">{formatDate(val)}</span>,
    },
    {
      key: 'status',
      label: 'Current Status',
      render: (val) => <Badge status={val} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => {
        const matchingPlacement = placements.find((p) => p.application_id === row.id)
        return (
          <div className="flex items-center gap-2">
            {row.status === 'selected' && matchingPlacement && matchingPlacement.offer_status === 'pending' && (
              <button
                onClick={() => handleAcceptOffer(matchingPlacement.id)}
                className="px-2.5 py-1 text-xs font-semibold rounded bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center gap-1"
              >
                <Check size={12} /> Accept Offer
              </button>
            )}

            {row.status === 'applied' && (
              <button
                onClick={() => setWithdrawTarget(row)}
                className="px-2.5 py-1 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 rounded border border-rose-200 transition"
              >
                Withdraw
              </button>
            )}

            <button
              onClick={() => openHistory(row)}
              className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded"
              title="View History Timeline"
            >
              <History size={16} />
            </button>
          </div>
        )
      },
    },
  ]

  return (
    <DashboardLayout title="My Submitted Applications">
      <div className="space-y-6">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Application Pipeline Status</h3>
            <p className="text-xs text-slate-500">Live tracking of your applications and recruiter decision states</p>
          </div>
        </div>

        <Table columns={columns} data={applications} loading={loading} />

        {/* History Modal */}
        <Modal
          isOpen={Boolean(historyApp)}
          onClose={() => setHistoryApp(null)}
          title={`Application Timeline: ${historyApp?.job_title}`}
        >
          {historyLoading ? (
            <p className="text-sm text-slate-500 py-4 text-center">Loading audit history...</p>
          ) : historyLogs.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">No update logs recorded yet.</p>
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

        {/* Confirm Withdraw */}
        <ConfirmDialog
          isOpen={Boolean(withdrawTarget)}
          onClose={() => setWithdrawTarget(null)}
          onConfirm={handleWithdraw}
          title="Withdraw Application"
          message={`Are you sure you want to withdraw your application for "${withdrawTarget?.job_title}" at ${withdrawTarget?.company_name}? This action cannot be undone.`}
          confirmText="Withdraw Application"
          danger
        />
      </div>
    </DashboardLayout>
  )
}

