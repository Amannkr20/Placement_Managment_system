import { useState, useEffect } from 'react'
import { Plus, Check, X, Edit, Trash2, Globe, Building2 } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Table from '../../components/common/Table'
import Modal from '../../components/common/Modal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { companyService } from '../../services/companyService'

export default function CompaniesPage() {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [currentCompany, setCurrentCompany] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    industry: '',
    location: '',
    website: '',
    description: '',
    is_verified: 1,
  })

  const fetchCompanies = async () => {
    setLoading(true)
    try {
      const res = await companyService.getAll()
      setCompanies(res.data?.data || res.data || [])
    } catch {
      toast.error('Failed to load companies.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCompanies()
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await companyService.create(formData)
      toast.success('Company added.')
      setIsAddOpen(false)
      fetchCompanies()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add company.')
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    try {
      await companyService.update(currentCompany.id, formData)
      toast.success('Company updated.')
      setIsEditOpen(false)
      fetchCompanies()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update company.')
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await companyService.remove(deleteTarget.id)
      toast.success('Company removed.')
      setDeleteTarget(null)
      fetchCompanies()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete company.')
    }
  }

  const handleApprove = async (id) => {
    try {
      await companyService.approve(id)
      toast.success('Company marked as verified.')
      fetchCompanies()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification update failed.')
    }
  }

  const handleReject = async (id) => {
    try {
      await companyService.reject(id)
      toast.success('Company marked as unverified.')
      fetchCompanies()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification update failed.')
    }
  }

  const openEdit = (comp) => {
    setCurrentCompany(comp)
    setFormData({
      name: comp.name,
      industry: comp.industry || '',
      location: comp.location || '',
      website: comp.website || '',
      description: comp.description || '',
      is_verified: comp.is_verified,
    })
    setIsEditOpen(true)
  }

  const columns = [
    {
      key: 'name',
      label: 'Company Name',
      render: (val, row) => (
        <div>
          <p className="font-semibold text-slate-900">{val}</p>
          <p className="text-xs text-slate-400 line-clamp-1">{row.description || 'No description'}</p>
        </div>
      ),
    },
    { key: 'industry', label: 'Industry' },
    { key: 'location', label: 'Headquarters' },
    {
      key: 'website',
      label: 'Website',
      render: (val) =>
        val ? (
          <a
            href={val.startsWith('http') ? val : `https://${val}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
          >
            <Globe size={13} /> {val.replace(/^https?:\/\//, '')}
          </a>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    {
      key: 'is_verified',
      label: 'Verification',
      render: (val, row) => (
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 text-xs font-semibold rounded-full border ${
              val
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            {val ? 'Verified' : 'Pending'}
          </span>
          {val ? (
            <button
              onClick={() => handleReject(row.id)}
              className="p-1 text-slate-400 hover:text-amber-600 rounded"
              title="Revoke Verification"
            >
              <X size={14} />
            </button>
          ) : (
            <button
              onClick={() => handleApprove(row.id)}
              className="p-1 text-slate-400 hover:text-emerald-600 rounded"
              title="Verify Company"
            >
              <Check size={14} />
            </button>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => openEdit(row)}
            className="p-1 text-slate-500 hover:text-blue-600 rounded hover:bg-slate-100"
            title="Edit Company"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => setDeleteTarget(row)}
            className="p-1 text-slate-500 hover:text-red-600 rounded hover:bg-red-50"
            title="Delete Company"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <DashboardLayout title="Partner Companies Directory">
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Company Partnerships</h3>
            <p className="text-xs text-slate-500">Manage registered and visiting corporate recruiters</p>
          </div>
          <button
            onClick={() => {
              setFormData({ name: '', industry: '', location: '', website: '', description: '', is_verified: 1 })
              setIsAddOpen(true)
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition"
          >
            <Plus size={16} /> Add Company
          </button>
        </div>

        <Table columns={columns} data={companies} loading={loading} />

        {/* Add Modal */}
        <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Register Company Profile">
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Industry</label>
                <input
                  type="text"
                  placeholder="e.g. IT, Cloud, FinTech"
                  value={formData.industry}
                  onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Location / HQ</label>
                <input
                  type="text"
                  placeholder="e.g. Bangalore"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Website URL</label>
              <input
                type="url"
                placeholder="https://example.com"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description / Overview</label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Save Company
              </button>
            </div>
          </form>
        </Modal>

        {/* Edit Modal */}
        <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Update Company Profile">
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Industry</label>
                <input
                  type="text"
                  value={formData.industry}
                  onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Website URL</label>
              <input
                type="url"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Save Changes
              </button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirm */}
        <ConfirmDialog
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          title="Delete Company Record"
          message={`Are you sure you want to delete ${deleteTarget?.name}? All associated job postings and placement records may be affected.`}
          confirmText="Delete Company"
          danger
        />
      </div>
    </DashboardLayout>
  )
}

