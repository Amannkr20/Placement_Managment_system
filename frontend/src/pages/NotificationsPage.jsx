import { useState, useEffect } from 'react'
import { Bell, Briefcase, FileText, Award, CheckCircle, Info } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../components/layout/DashboardLayout'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { notificationService } from '../services/notificationService'
import { formatDate } from '../utils/formatters'

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchNotifications = async () => {
    setLoading(true)
    try {
      const res = await notificationService.getAll()
      setNotifications(res.data?.data || res.data || [])
    } catch {
      toast.error('Failed to load notifications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [])

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markRead(id)
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n))
      )
    } catch {
      toast.error('Failed to mark notification as read.')
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead()
      toast.success('All notifications marked as read.')
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })))
    } catch {
      toast.error('Failed to mark all as read.')
    }
  }

  const typeIcon = {
    job: { icon: Briefcase, color: 'text-blue-600 bg-blue-50 border-blue-100' },
    application: { icon: FileText, color: 'text-amber-600 bg-amber-50 border-amber-100' },
    placement: { icon: Award, color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
    announcement: { icon: Info, color: 'text-purple-600 bg-purple-50 border-purple-100' },
    system: { icon: Bell, color: 'text-slate-600 bg-slate-50 border-slate-100' },
  }

  return (
    <DashboardLayout title="Notification Center">
      <div className="space-y-6 max-w-4xl">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Your Activity Updates</h3>
            <p className="text-xs text-slate-500">Live notifications on job postings, interview shortlists, and placement offers</p>
          </div>
          {notifications.some((n) => !n.is_read) && (
            <button
              onClick={handleMarkAllRead}
              className="px-3 py-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
            >
              Mark all as read
            </button>
          )}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : notifications.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-400">
            <Bell size={36} className="mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-slate-600">No notifications yet</p>
            <p className="text-xs text-slate-400 mt-1">We'll alert you whenever an action occurs on your profile.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => {
              const meta = typeIcon[n.type] || typeIcon.system
              const Icon = meta.icon
              return (
                <div
                  key={n.id}
                  onClick={() => !n.is_read && handleMarkAsRead(n.id)}
                  className={`p-4 rounded-xl border transition flex items-start gap-4 cursor-pointer ${
                    n.is_read
                      ? 'bg-white border-slate-200 hover:border-slate-300'
                      : 'bg-blue-50/40 border-blue-200 hover:bg-blue-50/60'
                  }`}
                >
                  <div className={`p-2.5 rounded-lg border shrink-0 ${meta.color}`}>
                    <Icon size={18} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className={`text-sm font-bold ${n.is_read ? 'text-slate-800' : 'text-blue-950'}`}>
                        {n.title}
                      </h4>
                      <span className="text-xs text-slate-400 shrink-0">{formatDate(n.created_at)}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                  </div>

                  {!n.is_read && <span className="h-2.5 w-2.5 rounded-full bg-blue-600 shrink-0 mt-1.5" />}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

