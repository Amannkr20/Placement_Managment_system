import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'

// Auth pages
import LoginPage from './pages/auth/LoginPage.jsx'
import RegisterPage from './pages/auth/RegisterPage.jsx'

// Admin pages
import AdminDashboard from './pages/admin/DashboardPage.jsx'
import AdminStudents from './pages/admin/StudentsPage.jsx'
import AdminCompanies from './pages/admin/CompaniesPage.jsx'
import AdminJobs from './pages/admin/JobsPage.jsx'
import AdminApplications from './pages/admin/ApplicationsPage.jsx'
import AdminPlacements from './pages/admin/PlacementsPage.jsx'
import AdminUsers from './pages/admin/UsersPage.jsx'
import AdminAuditLogs from './pages/admin/AuditLogsPage.jsx'

// Officer pages
import OfficerDashboard from './pages/officer/DashboardPage.jsx'
import OfficerApplications from './pages/officer/ApplicationsPage.jsx'
import OfficerDrives from './pages/officer/DrivesPage.jsx'

// Student pages
import StudentDashboard from './pages/student/DashboardPage.jsx'
import StudentJobs from './pages/student/JobsPage.jsx'
import StudentApplications from './pages/student/ApplicationsPage.jsx'
import StudentProfile from './pages/student/ProfilePage.jsx'

// Shared pages
import NotificationsPage from './pages/NotificationsPage.jsx'

import LoadingSpinner from './components/common/LoadingSpinner.jsx'

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth()

  if (loading) return <LoadingSpinner fullScreen />

  if (!isAuthenticated) return <Navigate to="/login" replace />

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const redirectMap = {
      admin: '/admin/dashboard',
      placement_officer: '/officer/dashboard',
      student: '/student/dashboard',
    }
    return <Navigate to={redirectMap[user?.role] || '/login'} replace />
  }

  return children
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Admin */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/students"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminStudents />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/companies"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminCompanies />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/jobs"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminJobs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/applications"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminApplications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/placements"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminPlacements />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminUsers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/audit-logs"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminAuditLogs />
          </ProtectedRoute>
        }
      />

      {/* Officer */}
      <Route
        path="/officer/dashboard"
        element={
          <ProtectedRoute allowedRoles={['placement_officer']}>
            <OfficerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/officer/applications"
        element={
          <ProtectedRoute allowedRoles={['placement_officer']}>
            <OfficerApplications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/officer/drives"
        element={
          <ProtectedRoute allowedRoles={['placement_officer']}>
            <OfficerDrives />
          </ProtectedRoute>
        }
      />

      {/* Student */}
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/jobs"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentJobs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/applications"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentApplications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/profile"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentProfile />
          </ProtectedRoute>
        }
      />

      {/* Shared */}
      <Route
        path="/notifications"
        element={
          <ProtectedRoute allowedRoles={['admin', 'placement_officer', 'student']}>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
