import { useState, useEffect } from 'react'
import { User, Mail, Hash, Phone, Award, FileText, Upload, Save, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { useAuth } from '../../context/AuthContext'
import { studentService } from '../../services/studentService'
import { authService } from '../../services/authService'
import { skillService } from '../../services/skillService'
import { getAssetUrl } from '../../services/api'

export default function StudentProfilePage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    semester: 8,
    cgpa: '',
  })

  const [resumeFile, setResumeFile] = useState(null)

  const fetchProfile = async () => {
    setLoading(true)
    try {
      const [userRes, skillRes] = await Promise.all([
        authService.getMe(),
        skillService.getAll(),
      ])
      const uData = userRes.data?.data || userRes.data
      const stu = uData.student || {}
      setProfile(stu)
      setFormData({
        full_name: stu.full_name || '',
        phone: stu.phone || '',
        semester: stu.semester || 8,
        cgpa: stu.cgpa || '',
      })
      setSkills(skillRes.data?.data || skillRes.data || [])
    } catch {
      toast.error('Failed to load profile details.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    if (!profile?.id) return

    setSaving(true)
    try {
      await studentService.update(profile.id, {
        full_name: formData.full_name,
        phone: formData.phone,
        semester: parseInt(formData.semester, 10),
        cgpa: parseFloat(formData.cgpa) || 0.0,
      })
      toast.success('Profile details saved.')
      fetchProfile()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const handleResumeUpload = async (e) => {
    e.preventDefault()
    if (!resumeFile) {
      toast.error('Please choose a PDF file.')
      return
    }

    if (resumeFile.type !== 'application/pdf') {
      toast.error('Only PDF files are supported.')
      return
    }

    setUploading(true)
    try {
      await studentService.uploadResume(profile.id, resumeFile)
      toast.success('Resume uploaded successfully.')
      setResumeFile(null)
      fetchProfile()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload resume.')
    } finally {
      setUploading(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout title="Student Academic Profile">
        <LoadingSpinner />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Student Academic Profile">
      <div className="space-y-6 max-w-4xl">
        {/* Profile Details Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Academic & Personal Details</h3>
              <p className="text-xs text-slate-500">Keep your contact and academic standing updated for recruiters</p>
            </div>
            <span
              className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                profile?.is_placed
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-blue-50 text-blue-700 border-blue-200'
              }`}
            >
              {profile?.is_placed ? 'Placed' : 'Seeking Placement'}
            </span>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="text"
                    required
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Enrollment ID (Read-only)</label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="text"
                    disabled
                    value={profile?.enrollment_number || ''}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  disabled
                  value={profile?.department_name || 'Engineering'}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Current CGPA</label>
                <div className="relative">
                  <Award className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    required
                    value={formData.cgpa}
                    onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-3">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition disabled:opacity-50"
              >
                <Save size={16} /> {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>

        {/* Resume PDF Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">Placement Resume (PDF)</h3>
            <p className="text-xs text-slate-500">Upload your latest resume (max 5MB, PDF only)</p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-red-50 text-red-600 rounded-lg border border-red-100">
                <FileText size={24} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {profile?.resume_path ? profile.resume_path.split('-').slice(1).join('-') || 'Resume.pdf' : 'No resume uploaded'}
                </p>
                <p className="text-xs text-slate-400">PDF document for job eligibility checks</p>
              </div>
            </div>

            {profile?.resume_path && (
              <a
                href={getAssetUrl(profile.resume_path)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 bg-white border border-slate-300 rounded-lg shadow-sm transition"
              >
                Download / View PDF
              </a>
            )}
          </div>

          <form onSubmit={handleResumeUpload} className="flex items-center gap-3 pt-2">
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setResumeFile(e.target.files[0])}
              className="text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            <button
              type="submit"
              disabled={uploading || !resumeFile}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition disabled:opacity-50"
            >
              <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload Resume'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  )
}

