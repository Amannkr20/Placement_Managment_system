import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  FileText,
  Award,
  ShieldCheck,
  History,
  Bell,
  LogOut,
  GraduationCap,
  Calendar,
  UserCheck,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const role = user?.role || 'student'

  const linksByRole = {
    admin: [
      { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/admin/students', label: 'Students', icon: GraduationCap },
      { to: '/admin/companies', label: 'Companies', icon: Building2 },
      { to: '/admin/jobs', label: 'Job Openings', icon: Briefcase },
      { to: '/admin/applications', label: 'Applications', icon: FileText },
      { to: '/admin/placements', label: 'Placements', icon: Award },
      { to: '/admin/users', label: 'Users & Roles', icon: Users },
      { to: '/admin/audit-logs', label: 'Audit Logs', icon: History },
      { to: '/notifications', label: 'Notifications', icon: Bell },
    ],
    placement_officer: [
      { to: '/officer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/officer/applications', label: 'Applications', icon: FileText },
      { to: '/officer/drives', label: 'Recruitment Drives', icon: Calendar },
      { to: '/notifications', label: 'Notifications', icon: Bell },
    ],
    student: [
      { to: '/student/dashboard', label: 'My Dashboard', icon: LayoutDashboard },
      { to: '/student/jobs', label: 'Browse Jobs', icon: Briefcase },
      { to: '/student/applications', label: 'My Applications', icon: FileText },
      { to: '/student/profile', label: 'My Profile', icon: UserCheck },
      { to: '/notifications', label: 'Notifications', icon: Bell },
    ],
  }

  const navLinks = linksByRole[role] || linksByRole.student

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 min-h-screen">
      {/* Brand Header */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800">
        <div className="h-9 w-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
          P
        </div>
        <div>
          <h1 className="text-white font-semibold text-base leading-tight">PlacementMS</h1>
          <p className="text-xs text-slate-400 capitalize">{role.replace('_', ' ')} Portal</p>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navLinks.map((link) => {
          const Icon = link.icon
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`
              }
            >
              <Icon size={18} />
              <span>{link.label}</span>
            </NavLink>
          )
        })}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-9 w-9 rounded-full bg-slate-700 text-white flex items-center justify-center font-medium text-sm">
            {user?.email?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">{user?.student?.full_name || user?.email || 'User'}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-950/30 transition-colors border border-red-900/40"
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>
    </aside>
  )
}

