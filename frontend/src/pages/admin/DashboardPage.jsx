import { useState, useEffect } from 'react'
import {
  Users,
  GraduationCap,
  Building2,
  Briefcase,
  FileCheck,
  TrendingUp,
  Award,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import DashboardLayout from '../../components/layout/DashboardLayout'
import StatCard from '../../components/common/StatCard'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { dashboardService } from '../../services/dashboardService'
import { formatCurrency } from '../../utils/formatters'

export default function DashboardPage() {
  const [summary, setSummary] = useState(null)
  const [deptStats, setDeptStats] = useState([])
  const [recentApps, setRecentApps] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sumRes, deptRes, appRes] = await Promise.all([
          dashboardService.getSummary(),
          dashboardService.getDeptStats(),
          dashboardService.getRecentApplications(),
        ])

        setSummary(sumRes.data?.data || sumRes.data || {})
        setDeptStats(deptRes.data?.data || deptRes.data || [])
        setRecentApps(appRes.data?.data || appRes.data || [])
      } catch (err) {
        console.error('Failed to load dashboard data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <DashboardLayout title="Admin Overview">
        <LoadingSpinner />
      </DashboardLayout>
    )
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

  const pieData = [
    { name: 'Placed', value: Number(summary?.placed_students || 0) },
    {
      name: 'Unplaced',
      value: Math.max(0, Number(summary?.total_students || 0) - Number(summary?.placed_students || 0)),
    },
  ]

  return (
    <DashboardLayout title="Admin Placement Dashboard">
      <div className="space-y-6">
        {/* Top Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Total Registered Students"
            value={summary?.total_students ?? 0}
            icon={GraduationCap}
            color="blue"
            subtitle={`${summary?.placed_students ?? 0} Placed`}
          />
          <StatCard
            title="Placement Percentage"
            value={`${summary?.placement_percentage ?? 0}%`}
            icon={TrendingUp}
            color="green"
            subtitle="Overall Campus Rate"
          />
          <StatCard
            title="Verified Companies"
            value={summary?.verified_companies ?? 0}
            icon={Building2}
            color="purple"
            subtitle="Actively Hiring"
          />
          <StatCard
            title="Active Job Openings"
            value={summary?.active_jobs ?? 0}
            icon={Briefcase}
            color="yellow"
            subtitle={`${summary?.total_applications ?? 0} Total Applications`}
          />
        </div>

        {/* Salary Package Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average Package (CTC)</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">
              {summary?.avg_package ? formatCurrency(summary.avg_package) : '₹0.00 LPA'}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Highest Package (CTC)</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">
              {summary?.highest_package ? formatCurrency(summary.highest_package) : '₹0.00 LPA'}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Selected Offers</p>
            <p className="text-2xl font-bold text-blue-600 mt-1">{summary?.selected_applications ?? 0}</p>
          </div>
        </div>

        {/* Analytics Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Department Placement Bar Chart */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-4">Department-wise Placement Percentage</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptStats} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="department" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value) => [`${value}%`, 'Placement %']} />
                  <Bar dataKey="placement_percentage" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Overall Ratio Pie Chart */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col items-center">
            <h3 className="text-base font-bold text-slate-900 mb-4 w-full text-left">Student Placement Ratio</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Applications Feed */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
            <h3 className="text-base font-bold text-slate-900">Recent Applications</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-xs font-semibold border-b border-slate-200 uppercase tracking-wider">
                  <th className="px-6 py-3">Student Name</th>
                  <th className="px-6 py-3">Enrollment</th>
                  <th className="px-6 py-3">Job Title</th>
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {recentApps.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-6 text-center text-slate-400">
                      No applications recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentApps.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-6 py-3.5 font-medium text-slate-800">{app.student_name}</td>
                      <td className="px-6 py-3.5 text-slate-500">{app.enrollment_number}</td>
                      <td className="px-6 py-3.5 text-slate-700">{app.job_title}</td>
                      <td className="px-6 py-3.5 text-slate-600">{app.company_name}</td>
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

