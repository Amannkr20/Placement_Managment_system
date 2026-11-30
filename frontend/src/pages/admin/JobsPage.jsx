import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, Calendar, MapPin, DollarSign, Building } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Table from '../../components/common/Table'
import Modal from '../../components/common/Modal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Badge from '../../components/common/Badge'
import { jobService } from '../../services/jobService'
import { companyService } from '../../services/companyService'
import { departmentService } from '../../services/departmentService'
import { skillService } from '../../services/skillService'
import { formatCurrency, formatDate } from '../../utils/formatters'

export default function JobsPage() {
  const [jobs, setJobs] = useState([])
  const [companies, setCompanies] = useState([])
  const [departments, setDepartments] = useState([])
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [currentJob, setCurrentJob] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  // Form State
  const [formData, setFormData] = useState({
    company_id: '',
    title: '',
    description: '',
    location: '',
    job_type: 'full-time',
    min_cgpa: '0.00',
    salary_lpa: '',
    application_deadline: '',
    status: 'published',
  })
  const [selectedDepts, setSelectedDepts] = useState([])
  const [selectedSkills, setSelectedSkills] = useState([])

  const fetchJobs = async () => {
    setLoading(true)
    try {
      const res = await jobService.getAll()
      setJobs(res.data?.data || res.data || [])
    } catch {
      toast.error('Failed to load job openings.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
    companyService.getAll().then((res) => {
      const list = res.data?.data || res.data || []
      setCompanies(list)
      if (list.length > 0 && !formData.company_id) {
        setFormData((prev) => ({ ...prev, company_id: list[0].id }))
      }
    })
    departmentService.getAll().then((res) => setDepartments(res.data?.data || res.data || []))
    skillService.getAll().then((res) => setSkills(res.data?.data || res.data || []))
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await jobService.create({
        ...formData,
        company_id: parseInt(formData.company_id, 10),
        min_cgpa: parseFloat(formData.min_cgpa) || 0.0,
        salary_lpa: formData.salary_lpa ? parseFloat(formData.salary_lpa) : null,
        eligible_department_ids: selectedDepts,
        required_skill_ids: selectedSkills,
      })
      toast.success('Job opening posted.')
      setIsCreateOpen(false)
      fetchJobs()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create job.')
    }
  }

  const handleStatusChange = async (jobId, newStatus) => {
    try {
      await jobService.updateStatus(jobId, newStatus)
      toast.success(`Job marked as ${newStatus}.`)
      fetchJobs()
    } catch {
      toast.error('Failed to update status.')
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await jobService.remove(deleteTarget.id)
      toast.success('Job opening deleted.')
      setDeleteTarget(null)
      fetchJobs()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete job.')
    }
  }

  const toggleDept = (deptId) => {
    setSelectedDepts((prev) =>
      prev.includes(deptId) ? prev.filter((id) => id !== deptId) : [...prev, deptId]
    )
  }

  const toggleSkill = (skillId) => {
    setSelectedSkills((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId]
    )
  }

  const columns = [
    {
      key: 'title',
      label: 'Job Title & Company',
      render: (val, row) => (
        <div>
          <p className="font-semibold text-slate-900">{val}</p>
          <p className="text-xs text-slate-500 font-medium">{row.company_name}</p>
        </div>
      ),
    },
    { key: 'location', label: 'Location' },
    {
      key: 'job_type',
      label: 'Type',
      render: (val) => (
        <span className="capitalize text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
          {val}
        </span>
      ),
    },
    { key: 'min_cgpa', label: 'Min CGPA', render: (val) => <span className="font-semibold">{Number(val).toFixed(2)}</span> },
    {
      key: 'salary_lpa',
      label: 'CTC (LPA)',
      render: (val) => <span className="font-semibold text-emerald-700">{formatCurrency(val)}</span>,
    },
    {
      key: 'application_deadline',
      label: 'Deadline',
      render: (val) => <span className="text-xs text-slate-600">{val ? formatDate(val) : 'Open'}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (val, row) => (
        <select
          value={val}
          onChange={(e) => handleStatusChange(row.id, e.target.value)}
          className="text-xs font-semibold px-2 py-1 rounded border border-slate-300 bg-white"
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="closed">Closed</option>
        </select>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <button
          onClick={() => setDeleteTarget(row)}
          className="p-1 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded"
          title="Delete Job"
        >
          <Trash2 size={16} />
        </button>
      ),
    },
  ]

  return (
    <DashboardLayout title="Campus Job Openings">
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Job Listings</h3>
            <p className="text-xs text-slate-500">Configure corporate eligibility criteria and recruitment posts</p>
          </div>
          <button
            onClick={() => {
              setSelectedDepts([])
              setSelectedSkills([])
              setIsCreateOpen(true)
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition"
          >
            <Plus size={16} /> Post Job Opening
          </button>
        </div>

        <Table columns={columns} data={jobs} loading={loading} />

        {/* Create Job Modal */}
        <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Campus Job Opening" size="xl">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Company</label>
                <select
                  required
                  value={formData.company_id}
                  onChange={(e) => setFormData({ ...formData, company_id: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Software Engineer"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Type</label>
                <select
                  value={formData.job_type}
                  onChange={(e) => setFormData({ ...formData, job_type: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option value="full-time">Full-Time</option>
                  <option value="internship">Internship</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  placeholder="e.g. Bangalore / Remote"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">CTC (Salary LPA)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 8.5"
                  value={formData.salary_lpa}
                  onChange={(e) => setFormData({ ...formData, salary_lpa: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Minimum CGPA Required</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  value={formData.min_cgpa}
                  onChange={(e) => setFormData({ ...formData, min_cgpa: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Application Deadline</label>
                <input
                  type="date"
                  value={formData.application_deadline}
                  onChange={(e) => setFormData({ ...formData, application_deadline: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
            </div>

            {/* Department Multi-Select */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Eligible Departments / Branches
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 bg-slate-50 border rounded-lg max-h-36 overflow-y-auto">
                {departments.map((d) => (
                  <label key={d.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedDepts.includes(d.id)}
                      onChange={() => toggleDept(d.id)}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span>{d.code}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Skills Multi-Select */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Required Skills</label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 p-3 bg-slate-50 border rounded-lg max-h-36 overflow-y-auto">
                {skills.map((s) => (
                  <label key={s.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedSkills.includes(s.id)}
                      onChange={() => toggleSkill(s.id)}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span>{s.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Job Description & Responsibilities</label>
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
                onClick={() => setIsCreateOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Publish Job
              </button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirm */}
        <ConfirmDialog
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          title="Delete Job Opening"
          message={`Are you sure you want to delete "${deleteTarget?.title}"? Applications linked to this opening may be affected.`}
          confirmText="Delete Job"
          danger
        />
      </div>
    </DashboardLayout>
  )
}

