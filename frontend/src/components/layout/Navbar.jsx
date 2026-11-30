import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Bell, ShieldCheck, User } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { notificationService } from '../../services/notificationService'

export default function Navbar({ title }) {
  const { user } = useAuth()
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    let isMounted = true
    const fetchUnread = async () => {
      try {
        const res = await notificationService.getAll()
        const items = res.data?.data || res.data || []
        if (isMounted) {
          const unread = items.filter((n) => !n.is_read).length
          setUnreadCount(unread)
        }
      } catch {
        // silent fail on notification count
      }
    }
    fetchUnread()
    return () => {
      isMounted = false
    }
  }, [])

  const roleBadgeColor = {
    admin: 'bg-purple-50 text-purple-700 border-purple-200',
    placement_officer: 'bg-blue-50 text-blue-700 border-blue-200',
    student: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  }

  const role = user?.role || 'student'

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-bold text-slate-800">{title || 'Placement Management System'}</h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Role Badge */}
        <span
          className={`px-2.5 py-1 text-xs font-semibold rounded-full border capitalize ${
            roleBadgeColor[role] || 'bg-slate-50 text-slate-700 border-slate-200'
          }`}
        >
          {role.replace('_', ' ')}
        </span>

        {/* Notifications */}
        <Link
          to="/notifications"
          className="relative p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          title="Notifications"
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  )
}

