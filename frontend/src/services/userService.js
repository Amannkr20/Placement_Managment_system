import api from './api.js'

export const userService = {
  getAll: (params) => api.get('/users', { params }),
  toggleActive: (id, isActive) => api.patch(`/users/${id}/active`, { is_active: isActive }),
  toggleApproved: (id, isApproved) => api.patch(`/users/${id}/approve`, { is_approved: isApproved }),
  updateRole: (id, role) => api.patch(`/users/${id}/role`, { role }),
}
