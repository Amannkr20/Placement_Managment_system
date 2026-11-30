import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Award, Briefcase, FileText, CheckCircle, Clock, Building } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import StatCard from '../../components/common/StatCard'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { useAuth } from '../../context/AuthContext'
import { applicationService } from '../../services/applicationService'
import { placementService } from '../../services/placementService'
import { formatCurrency, formatDate } from '../../utils/formatters'

export default function StudentDashboard() {
  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [placements, setPlacements] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appRes, placeRes] = await Promise.all([
          applicationService.getAll(),
          placementService.getAll(),
        ])
        setApplications(appRes.data?.data || appRes.data || [])
        setPlacements(placeRes.data?.data || placeRes.data || [])
      } catch (err) {
        console.error('Failed to load student data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <DashboardLayout title="Student Workspace">
        <LoadingSpinner />
      </DashboardLayout>
    )
  }

  const student = user?.student || {}
  const totalApplied = applications.length
  const interviews = applications.filter((a) => a.status === 'interview_scheduled').length
  const offers = placements.length
  const acceptedOffer = placements.find((p) => p.offer_status === 'accepted')

  return (
    <DashboardLayout title="Student Placement Hub">
      <div className="space-y-6">
        {/* Placement Status Banner */}
        {acceptedOffer ? (
          <div className="bg-emerald-500 text-white rounded-2xl p-6 shadow-sm flex items-center justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600 text-xs font-bold uppercase tracking-wider mb-2">
                <CheckCircle size={14} /> Officially Placed
              </div>
              <h2 className="text-2xl font-bold">Congratulations, {student.full_name || 'Candidate'}!</h2>
              <p className="text-emerald-100 text-sm mt-1">
                You have accepted an offer from <strong className="text-white">{acceptedOffer.company_name}</strong> as a{' '}
                <strong className="text-white">{acceptedOffer.designation}</strong> with a package of{' '}
                <strong className="text-white">{formatCurrency(acceptedOffer.ctc_lpa)}</strong>.
              </p>
            </div>
            <Award size={64} className="text-emerald-200/50 hidden sm:block" />
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Welcome, {student.full_name || user?.email}!</h2>
              <p className="text-slate-500 text-sm mt-1">
                Department of {student.department_name || 'Engineering'} • CGPA: {Number(student.cgpa || 0).toFixed(2)}
              </p>
            </div>
            <Link
              to="/student/jobs"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition"
            >
              Browse Open Jobs ➔
            </Link>
          </div>
        )}

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <StatCard
            title="Jobs Applied"
            value={totalApplied}
            icon={Briefcase}
            color="blue"
            subtitle="Campus Applications"
          />
          <StatCard
            title="Interviews Scheduled"
            value={interviews}
            icon={Clock}
            color="yellow"
            subtitle="Upcoming Rounds"
          />
          <StatCard
            title="Offers Received"
            value={offers}
            icon={Award}
            color="green"
            subtitle="Placement Offers"
          />
        </div>

        {/* My Applications Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
            <h3 className="text-base font-bold text-slate-900">My Application Pipeline</h3>
            <Link to="/student/applications" className="text-xs font-semibold text-blue-600 hover:underline">
              View All History
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-xs font-semibold border-b border-slate-200 uppercase tracking-wider">
                  <th className="px-6 py-3">Job Title</th>
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3">Salary Package</th>
                  <th className="px-6 py-3">Applied On</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {applications.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-slate-400">
                      You haven't applied to any jobs yet.{' '}
                      <Link to="/student/jobs" className="text-blue-600 underline font-medium">
                        Browse eligible jobs now
                      </Link>
                    </td>
                  </tr>
                ) : (
                  applications.slice(0, 5).map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-6 py-3.5 font-semibold text-slate-800">{app.job_title}</td>
                      <td className="px-6 py-3.5 text-slate-600">{app.company_name}</td>
                      <td className="px-6 py-3.5 font-medium text-emerald-700">{formatCurrency(app.salary_lpa)}</td>
                      <td className="px-6 py-3.5 text-slate-500 text-xs">{formatDate(app.applied_at)}</td>
                      <td className="px-6 py-3.5">
                        <Badge status={app.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

