import { useState, useEffect } from 'react'
import { Calendar, Building, MapPin, Users, Plus, CheckCircle, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Modal from '../../components/common/Modal'
import { companyService } from '../../services/companyService'
import { formatDate } from '../../utils/formatters'

export default function DrivesPage() {
  const [drives, setDrives] = useState([
    {
      id: 1,
      title: 'TechNova Campus Drive 2026',
      company_name: 'TechNova Solutions',
      drive_date: '2026-11-20',
      venue: 'Main Auditorium',
      rounds: [
        { round_number: 1, round_type: 'aptitude', description: 'Online aptitude and coding test' },
        { round_number: 2, round_type: 'technical', description: 'Data structures & system design interview' },
        { round_number: 3, round_type: 'hr', description: 'HR culture fit & offer rollout' },
      ],
    },
    {
      id: 2,
      title: 'DataBridge Analytics Drive',
      company_name: 'DataBridge Analytics',
      drive_date: '2026-11-25',
      venue: 'Seminar Hall A',
      rounds: [
        { round_number: 1, round_type: 'aptitude', description: 'Math, Statistics, and SQL assessment' },
        { round_number: 2, round_type: 'technical', description: 'Python & machine learning problem solving' },
      ],
    },
  ])

  const [isAddOpen, setIsAddOpen] = useState(false)
  const [companies, setCompanies] = useState([])
  const [formData, setFormData] = useState({
    title: '',
    company_name: '',
    drive_date: '',
    venue: '',
  })

  useEffect(() => {
    companyService.getAll().then((res) => {
      const list = res.data?.data || res.data || []
      setCompanies(list)
      if (list.length > 0) setFormData((prev) => ({ ...prev, company_name: list[0].name }))
    })
  }, [])

  const handleCreate = (e) => {
    e.preventDefault()
    const newDrive = {
      id: Date.now(),
      ...formData,
      rounds: [
        { round_number: 1, round_type: 'aptitude', description: 'General aptitude screening' },
        { round_number: 2, round_type: 'technical', description: 'Technical interview' },
      ],
    }
    setDrives([newDrive, ...drives])
    toast.success('Recruitment drive scheduled.')
    setIsAddOpen(false)
  }

  return (
    <DashboardLayout title="Campus Recruitment Drives">
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Recruitment Drive Events</h3>
            <p className="text-xs text-slate-500">Coordinate on-campus and virtual hiring rounds</p>
          </div>
          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition"
          >
            <Plus size={16} /> Schedule Drive
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {drives.map((d) => (
            <div key={d.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-base">{d.title}</h4>
                  <p className="text-xs text-blue-600 font-semibold mt-0.5">{d.company_name}</p>
                </div>
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  Scheduled
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Calendar size={14} className="text-slate-400" /> {formatDate(d.drive_date)}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin size={14} className="text-slate-400" /> {d.venue}
                </span>
              </div>

              {/* Rounds */}
              <div className="border-t border-slate-100 pt-3">
                <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Selection Rounds</p>
                <div className="space-y-2">
                  {d.rounds.map((r) => (
                    <div key={r.round_number} className="flex items-start gap-2 text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      <span className="h-5 w-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[11px] shrink-0">
                        {r.round_number}
                      </span>
                      <div>
                        <p className="font-semibold text-slate-800 capitalize">{r.round_type} Round</p>
                        <p className="text-slate-500">{r.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Schedule Modal */}
        <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Schedule Recruitment Drive">
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Drive Title</label>
              <input
                type="text"
                required
                placeholder="e.g. InfyEdge Placement Drive 2026"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Company</label>
              <select
                value={formData.company_name}
                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                {companies.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={formData.drive_date}
                  onChange={(e) => setFormData({ ...formData, drive_date: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Venue / Platform</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Auditorium / Zoom"
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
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
                Schedule Event
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  )
}

