import { useState, useEffect } from 'react'
import { Plus, Upload, Trash2, Edit, FileText, CheckCircle, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Table from '../../components/common/Table'
import Modal from '../../components/common/Modal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Badge from '../../components/common/Badge'
import { studentService } from '../../services/studentService'
import { departmentService } from '../../services/departmentService'
import { getAssetUrl } from '../../services/api'

export default function StudentsPage() {
  const [students, setStudents] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [search, setSearch] = useState('')
  const [selectedDept, setSelectedDept] = useState('')
  const [selectedPlaced, setSelectedPlaced] = useState('')

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [currentStudent, setCurrentStudent] = useState(null)

  // Form Data
  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    enrollment_number: '',
    phone: '',
    department_id: '',
    semester: 8,
    cgpa: '',
    is_eligible: 1,
    is_placed: 0,
  })

  // CSV File
  const [csvFile, setCsvFile] = useState(null)

  const fetchStudents = async () => {
    setLoading(true)
    try {
      const res = await studentService.getAll({
        search: search || undefined,
        department_id: selectedDept || undefined,
        is_placed: selectedPlaced !== '' ? selectedPlaced : undefined,
      })
      setStudents(res.data?.data || res.data || [])
    } catch {
      toast.error('Failed to load students.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    departmentService.getAll().then((res) => {
      const depts = res.data?.data || res.data || []
      setDepartments(depts)
      if (depts.length > 0 && !formData.department_id) {
        setFormData((prev) => ({ ...prev, department_id: depts[0].id }))
      }
    })
  }, [])

  useEffect(() => {
    fetchStudents()
  }, [selectedDept, selectedPlaced])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    fetchStudents()
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await studentService.create({
        ...formData,
        department_id: parseInt(formData.department_id, 10),
        semester: parseInt(formData.semester, 10),
        cgpa: parseFloat(formData.cgpa) || 0.0,
      })
      toast.success('Student added successfully.')
      setIsAddOpen(false)
      fetchStudents()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create student.')
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    try {
      await studentService.update(currentStudent.id, {
        ...formData,
        department_id: parseInt(formData.department_id, 10),
        semester: parseInt(formData.semester, 10),
        cgpa: parseFloat(formData.cgpa) || 0.0,
      })
      toast.success('Student updated.')
      setIsEditOpen(false)
      fetchStudents()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update student.')
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await studentService.remove(deleteTarget.id)
      toast.success('Student deleted.')
      setDeleteTarget(null)
      fetchStudents()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete student.')
    }
  }

  const handleImportCSV = async (e) => {
    e.preventDefault()
    if (!csvFile) {
      toast.error('Please choose a CSV file.')
      return
    }
    try {
      await studentService.importCSV(csvFile)
      toast.success('CSV import completed.')
      setIsImportOpen(false)
      setCsvFile(null)
      fetchStudents()
    } catch (err) {
      toast.error(err.response?.data?.message || 'CSV Import failed.')
    }
  }

  const openEdit = (stu) => {
    setCurrentStudent(stu)
    setFormData({
      full_name: stu.full_name,
      enrollment_number: stu.enrollment_number,
      phone: stu.phone || '',
      department_id: stu.department_id,
      semester: stu.semester,
      cgpa: stu.cgpa,
      is_eligible: stu.is_eligible,
      is_placed: stu.is_placed,
    })
    setIsEditOpen(true)
  }

  const columns = [
    { key: 'enrollment_number', label: 'Enrollment' },
    {
      key: 'full_name',
      label: 'Student Name',
      render: (val, row) => (
        <div>
          <p className="font-semibold text-slate-900">{val}</p>
          <p className="text-xs text-slate-400">{row.email}</p>
        </div>
      ),
    },
    { key: 'department_name', label: 'Department' },
    { key: 'cgpa', label: 'CGPA', render: (val) => <span className="font-semibold">{Number(val).toFixed(2)}</span> },
    {
      key: 'is_placed',
      label: 'Placement',
      render: (val) => (
        <span
          className={`px-2 py-0.5 text-xs font-semibold rounded-full border ${
            val ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'
          }`}
        >
          {val ? 'Placed' : 'Seeking'}
        </span>
      ),
    },
    {
      key: 'resume_path',
      label: 'Resume',
      render: (val) =>
        val ? (
          <a
            href={getAssetUrl(val)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium underline"
          >
            <FileText size={14} /> PDF
          </a>
        ) : (
          <span className="text-xs text-slate-400">None</span>
        ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => openEdit(row)}
            className="p-1 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded transition"
            title="Edit Student"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => setDeleteTarget(row)}
            className="p-1 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded transition"
            title="Delete Student"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <DashboardLayout title="Student Database Management">
      <div className="space-y-6">
        {/* Action Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search name or enrollment..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 w-64"
            />
            <button
              type="submit"
              className="px-3 py-2 text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
            >
              Filter
            </button>
          </form>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code}
                </option>
              ))}
            </select>

            <select
              value={selectedPlaced}
              onChange={(e) => setSelectedPlaced(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
            >
              <option value="">All Statuses</option>
              <option value="1">Placed</option>
              <option value="0">Seeking</option>
            </select>

            <button
              onClick={() => setIsImportOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            >
              <Upload size={16} /> Import CSV
            </button>

            <button
              onClick={() => setIsAddOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition"
            >
              <Plus size={16} /> Add Student
            </button>
          </div>
        </div>

        {/* Table */}
        <Table columns={columns} data={students} loading={loading} />

        {/* Add Student Modal */}
        <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Register New Student" size="lg">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Enrollment Number</label>
                <input
                  type="text"
                  required
                  value={formData.enrollment_number}
                  onChange={(e) => setFormData({ ...formData, enrollment_number: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Login Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                <select
                  value={formData.department_id}
                  onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
                <input
                  type="number"
                  min="1"
                  max="8"
                  value={formData.semester}
                  onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">CGPA</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  required
                  value={formData.cgpa}
                  onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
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
                Create Student
              </button>
            </div>
          </form>
        </Modal>

        {/* Edit Student Modal */}
        <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Student Profile" size="lg">
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Enrollment Number</label>
                <input
                  type="text"
                  required
                  value={formData.enrollment_number}
                  onChange={(e) => setFormData({ ...formData, enrollment_number: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                <select
                  value={formData.department_id}
                  onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">CGPA</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  required
                  value={formData.cgpa}
                  onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Placement Status</label>
                <select
                  value={formData.is_placed}
                  onChange={(e) => setFormData({ ...formData, is_placed: parseInt(e.target.value, 10) })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option value={0}>Seeking Placement</option>
                  <option value={1}>Placed</option>
                </select>
              </div>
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

        {/* CSV Import Modal */}
        <Modal isOpen={isImportOpen} onClose={() => setIsImportOpen(false)} title="Bulk Student CSV Import">
          <form onSubmit={handleImportCSV} className="space-y-4">
            <p className="text-sm text-slate-600">
              Upload a standard comma-separated CSV with headers:
              <code className="block mt-1 p-2 bg-slate-50 border rounded text-xs text-slate-700 font-mono">
                email, full_name, enrollment_number, department_id, semester, cgpa, phone
              </code>
            </p>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setCsvFile(e.target.files[0])}
              className="w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsImportOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Start Import
              </button>
            </div>
          </form>
        </Modal>

        {/* Confirm Delete */}
        <ConfirmDialog
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          title="Delete Student Record"
          message={`Are you sure you want to permanently delete ${deleteTarget?.full_name} (${deleteTarget?.enrollment_number})? All associated applications will also be removed.`}
          confirmText="Delete Student"
          danger
        />
      </div>
    </DashboardLayout>
  )
}

