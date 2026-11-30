import api from './api.js'

export const placementService = {
  getAll: (params) => api.get('/placements', { params }),
  getById: (id) => api.get(`/placements/${id}`),
  update: (id, data) => api.put(`/placements/${id}`, data),
  acceptOffer: (id) => api.patch(`/placements/${id}/accept`),
  rejectOffer: (id) => api.patch(`/placements/${id}/reject`),
}
