import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Users, Briefcase, FileCheck, Calendar } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import StatCard from '../../components/common/StatCard'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { dashboardService } from '../../services/dashboardService'
import { formatDate } from '../../utils/formatters'

export default function OfficerDashboard() {
  const [summary, setSummary] = useState(null)
  const [recentApps, setRecentApps] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sumRes, appRes] = await Promise.all([
          dashboardService.getSummary(),
          dashboardService.getRecentApplications(),
        ])
        setSummary(sumRes.data?.data || sumRes.data || {})
        setRecentApps(appRes.data?.data || appRes.data || [])
      } catch (err) {
        console.error('Officer dashboard failed to load:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <DashboardLayout title="Placement Officer Workspace">
        <LoadingSpinner />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Placement Officer Workspace">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Total Candidates"
            value={summary?.total_students ?? 0}
            icon={Users}
            color="blue"
            subtitle={`${summary?.placed_students ?? 0} Placed`}
          />
          <StatCard
            title="Active Job Drives"
            value={summary?.active_jobs ?? 0}
            icon={Briefcase}
            color="yellow"
            subtitle="Campus Openings"
          />
          <StatCard
            title="Pending Applications"
            value={summary?.total_applications ?? 0}
            icon={FileCheck}
            color="purple"
            subtitle="Require Review"
          />
          <StatCard
            title="Placement Rate"
            value={`${summary?.placement_percentage ?? 0}%`}
            icon={Calendar}
            color="green"
            subtitle="Batch Target Met"
          />
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/officer/applications"
            className="p-5 bg-white border border-slate-200 rounded-xl hover:border-blue-500 hover:shadow-sm transition group"
          >
            <h4 className="font-semibold text-slate-800 group-hover:text-blue-600 transition">
              Review Candidate Applications ➔
            </h4>
            <p className="text-xs text-slate-500 mt-1">Shortlist candidates, schedule interviews, and log evaluation remarks.</p>
          </Link>
          <Link
            to="/officer/drives"
            className="p-5 bg-white border border-slate-200 rounded-xl hover:border-blue-500 hover:shadow-sm transition group"
          >
            <h4 className="font-semibold text-slate-800 group-hover:text-blue-600 transition">
              Manage Recruitment Drives ➔
            </h4>
            <p className="text-xs text-slate-500 mt-1">Organize aptitude tests, technical interviews, and HR rounds.</p>
          </Link>
        </div>

        {/* Recent Applications Feed */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
            <h3 className="text-base font-bold text-slate-900">Recent Applications Needing Action</h3>
            <Link to="/officer/applications" className="text-xs font-semibold text-blue-600 hover:underline">
              View All Pipeline
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-xs font-semibold border-b border-slate-200 uppercase tracking-wider">
                  <th className="px-6 py-3">Student Name</th>
                  <th className="px-6 py-3">Department</th>
                  <th className="px-6 py-3">Job Title</th>
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {recentApps.slice(0, 5).map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-6 py-3.5 font-medium text-slate-800">{app.student_name}</td>
                    <td className="px-6 py-3.5 text-slate-600">{app.department_name || 'CSE'}</td>
                    <td className="px-6 py-3.5 text-slate-700">{app.job_title}</td>
                    <td className="px-6 py-3.5 text-slate-600">{app.company_name}</td>
                    <td className="px-6 py-3.5">
                      <Badge status={app.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

