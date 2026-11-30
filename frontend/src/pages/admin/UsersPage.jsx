import { useState, useEffect } from 'react'
import { Shield, Check, X, UserX, UserCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Table from '../../components/common/Table'
import { userService } from '../../services/userService'
import { formatDate } from '../../utils/formatters'

export default function UsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await userService.getAll()
      setUsers(res.data?.data || res.data || [])
    } catch {
      toast.error('Failed to load users.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleToggleActive = async (id, currentVal) => {
    try {
      await userService.toggleActive(id, !currentVal)
      toast.success(`User ${!currentVal ? 'activated' : 'deactivated'}.`)
      fetchUsers()
    } catch {
      toast.error('Failed to update active state.')
    }
  }

  const handleToggleApproved = async (id, currentVal) => {
    try {
      await userService.toggleApproved(id, !currentVal)
      toast.success(`User approval status updated.`)
      fetchUsers()
    } catch {
      toast.error('Failed to update approval status.')
    }
  }

  const handleRoleChange = async (id, newRole) => {
    try {
      await userService.updateRole(id, newRole)
      toast.success(`Role changed to ${newRole}.`)
      fetchUsers()
    } catch {
      toast.error('Failed to update user role.')
    }
  }

  const columns = [
    { key: 'email', label: 'User Email', render: (val) => <span className="font-semibold text-slate-800">{val}</span> },
    {
      key: 'role',
      label: 'System Role',
      render: (val, row) => (
        <select
          value={val}
          onChange={(e) => handleRoleChange(row.id, e.target.value)}
          className="text-xs font-semibold px-2 py-1 rounded border border-slate-300 bg-white capitalize"
        >
          <option value="admin">Admin</option>
          <option value="placement_officer">Placement Officer</option>
          <option value="student">Student</option>
        </select>
      ),
    },
    {
      key: 'is_active',
      label: 'Active Status',
      render: (val, row) => (
        <button
          onClick={() => handleToggleActive(row.id, val)}
          className={`px-2 py-0.5 text-xs font-semibold rounded-full border flex items-center gap-1 transition ${
            val
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
              : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
          }`}
        >
          {val ? <Check size={12} /> : <X size={12} />}
          {val ? 'Active' : 'Disabled'}
        </button>
      ),
    },
    {
      key: 'is_approved',
      label: 'Approval Status',
      render: (val, row) => (
        <button
          onClick={() => handleToggleApproved(row.id, val)}
          className={`px-2 py-0.5 text-xs font-semibold rounded-full border flex items-center gap-1 transition ${
            val
              ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
              : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
          }`}
        >
          {val ? 'Approved' : 'Pending'}
        </button>
      ),
    },
    {
      key: 'created_at',
      label: 'Registered',
      render: (val) => <span className="text-xs text-slate-500">{formatDate(val)}</span>,
    },
  ]

  return (
    <DashboardLayout title="Access Control & User Accounts">
      <div className="space-y-6">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Authentication & Roles</h3>
            <p className="text-xs text-slate-500">Manage credentials, permissions, and account verification states</p>
          </div>
        </div>

        <Table columns={columns} data={users} loading={loading} />
      </div>
    </DashboardLayout>
  )
}

