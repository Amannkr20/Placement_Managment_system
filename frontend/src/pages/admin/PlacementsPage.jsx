import { useState, useEffect } from 'react'
import { Award, Edit, CheckCircle, Clock, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Table from '../../components/common/Table'
import Modal from '../../components/common/Modal'
import { placementService } from '../../services/placementService'
import { formatCurrency, formatDate } from '../../utils/formatters'

export default function PlacementsPage() {
  const [placements, setPlacements] = useState([])
  const [loading, setLoading] = useState(true)

  // Edit Modal
  const [editRecord, setEditRecord] = useState(null)
  const [formData, setFormData] = useState({
    designation: '',
    ctc_lpa: '',
    offer_status: 'pending',
    joining_date: '',
  })

  const fetchPlacements = async () => {
    setLoading(true)
    try {
      const res = await placementService.getAll()
      setPlacements(res.data?.data || res.data || [])
    } catch {
      toast.error('Failed to load placement records.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPlacements()
  }, [])

  const handleUpdate = async (e) => {
    e.preventDefault()
    try {
      await placementService.update(editRecord.id, {
        ...formData,
        ctc_lpa: parseFloat(formData.ctc_lpa) || 0.0,
      })
      toast.success('Placement record updated.')
      setEditRecord(null)
      fetchPlacements()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update placement record.')
    }
  }

  const openEdit = (record) => {
    setEditRecord(record)
    setFormData({
      designation: record.designation,
      ctc_lpa: record.ctc_lpa || '',
      offer_status: record.offer_status || 'pending',
      joining_date: record.joining_date ? record.joining_date.split('T')[0] : '',
    })
  }

  const columns = [
    {
      key: 'student_name',
      label: 'Selected Student',
      render: (val, row) => (
        <div>
          <p className="font-semibold text-slate-900">{val}</p>
          <p className="text-xs text-slate-400">{row.enrollment_number}</p>
        </div>
      ),
    },
    { key: 'department_name', label: 'Department' },
    { key: 'company_name', label: 'Hiring Company' },
    { key: 'designation', label: 'Job Designation' },
    {
      key: 'ctc_lpa',
      label: 'Offered CTC',
      render: (val) => <span className="font-bold text-emerald-700">{formatCurrency(val)}</span>,
    },
    {
      key: 'offer_status',
      label: 'Offer Status',
      render: (val) => {
        const styles = {
          accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          pending: 'bg-amber-50 text-amber-700 border-amber-200',
          rejected: 'bg-rose-50 text-rose-700 border-rose-200',
        }
        return (
          <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border capitalize ${styles[val] || styles.pending}`}>
            {val}
          </span>
        )
      },
    },
    {
      key: 'selection_date',
      label: 'Selection Date',
      render: (val) => <span className="text-xs text-slate-600">{val ? formatDate(val) : '—'}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <button
          onClick={() => openEdit(row)}
          className="p-1 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded"
          title="Edit Placement Details"
        >
          <Edit size={16} />
        </button>
      ),
    },
  ]

  return (
    <DashboardLayout title="Official Placement Records">
      <div className="space-y-6">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Campus Placements Registry</h3>
            <p className="text-xs text-slate-500">Official offers, accepted appointments, and packages</p>
          </div>
        </div>

        <Table columns={columns} data={placements} loading={loading} />

        {/* Edit Modal */}
        <Modal
          isOpen={Boolean(editRecord)}
          onClose={() => setEditRecord(null)}
          title={`Edit Placement Record: ${editRecord?.student_name}`}
        >
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Designation</label>
              <input
                type="text"
                required
                value={formData.designation}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Annual CTC (LPA)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={formData.ctc_lpa}
                  onChange={(e) => setFormData({ ...formData, ctc_lpa: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Offer Status</label>
                <select
                  value={formData.offer_status}
                  onChange={(e) => setFormData({ ...formData, offer_status: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option value="pending">Pending Student Acceptance</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Scheduled Joining Date</label>
              <input
                type="date"
                value={formData.joining_date}
                onChange={(e) => setFormData({ ...formData, joining_date: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditRecord(null)}
                className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Update Record
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  )
}

