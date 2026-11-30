import { useState, useEffect } from 'react'
import { Briefcase, Building, MapPin, DollarSign, Calendar, Check, Search, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { jobService } from '../../services/jobService'
import { applicationService } from '../../services/applicationService'
import { formatCurrency, formatDate } from '../../utils/formatters'

export default function JobsPage() {
  const [jobs, setJobs] = useState([])
  const [appliedJobIds, setAppliedJobIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [applyingJob, setApplyingJob] = useState(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [jobsRes, appsRes] = await Promise.all([
        jobService.getEligible(),
        applicationService.getAll(),
      ])

      const jobList = jobsRes.data?.data || jobsRes.data || []
      const appList = appsRes.data?.data || appsRes.data || []

      setJobs(jobList)
      setAppliedJobIds(appList.map((a) => a.job_id))
    } catch {
      toast.error('Failed to load eligible jobs.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleApply = async () => {
    if (!applyingJob) return
    try {
      await applicationService.apply(applyingJob.id)
      toast.success(`Applied for ${applyingJob.title}!`)
      setAppliedJobIds((prev) => [...prev, applyingJob.id])
      setApplyingJob(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application.')
    }
  }

  const filteredJobs = jobs.filter((j) => {
    const matchesSearch =
      (j.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (j.company_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (j.location || '').toLowerCase().includes(search.toLowerCase())
    const matchesType = !typeFilter || j.job_type === typeFilter
    return matchesSearch && matchesType
  })

  return (
    <DashboardLayout title="Eligible Job Openings">
      <div className="space-y-6">
        {/* Header & Filter Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search by role, company, or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
            >
              <option value="">All Job Types</option>
              <option value="full-time">Full-Time</option>
              <option value="internship">Internship</option>
            </select>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center gap-3 text-xs text-blue-800">
          <AlertCircle size={18} className="shrink-0 text-blue-600" />
          <span>
            Only jobs matching your <strong>CGPA cutoff</strong> and registered <strong>department</strong> are displayed here (enforced via database query).
          </span>
        </div>

        {/* Jobs Grid */}
        {loading ? (
          <LoadingSpinner />
        ) : filteredJobs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500">
            <Briefcase size={36} className="mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-slate-700">No eligible job openings found</p>
            <p className="text-xs text-slate-400 mt-1">Check back later as recruiters publish new campus openings.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job) => {
              const hasApplied = appliedJobIds.includes(job.id) || Boolean(job.already_applied_id)
              return (
                <div
                  key={job.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-slate-300 transition flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-slate-900 text-base leading-snug">{job.title}</h4>
                        <p className="text-xs font-semibold text-blue-600 mt-0.5">{job.company_name}</p>
                      </div>
                      <span className="capitalize text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {job.job_type}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-500 pt-1">
                      <p className="flex items-center gap-2">
                        <MapPin size={14} className="text-slate-400" />
                        <span>{job.location || 'Flexible'}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <DollarSign size={14} className="text-slate-400" />
                        <span className="font-semibold text-emerald-700">{formatCurrency(job.salary_lpa)}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Calendar size={14} className="text-slate-400" />
                        <span>Deadline: {job.application_deadline ? formatDate(job.application_deadline) : 'Rolling'}</span>
                      </p>
                    </div>

                    {job.description && (
                      <p className="text-xs text-slate-600 line-clamp-2 pt-2 border-t border-slate-100">
                        {job.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-5 mt-4 border-t border-slate-100">
                    {hasApplied ? (
                      <button
                        disabled
                        className="w-full py-2 px-3 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center gap-1.5 cursor-default"
                      >
                        <Check size={14} /> Already Applied
                      </button>
                    ) : (
                      <button
                        onClick={() => setApplyingJob(job)}
                        className="w-full py-2 px-3 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition"
                      >
                        Apply for Position
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Apply Confirm Dialog */}
        <ConfirmDialog
          isOpen={Boolean(applyingJob)}
          onClose={() => setApplyingJob(null)}
          onConfirm={handleApply}
          title="Submit Job Application"
          message={`Are you sure you want to apply for the position of "${applyingJob?.title}" at ${applyingJob?.company_name}? Your registered profile and resume will be submitted.`}
          confirmText="Confirm Application"
        />
      </div>
    </DashboardLayout>
  )
}

