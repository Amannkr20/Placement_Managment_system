import api from './api.js'

export const companyService = {
  getAll: (params) => api.get('/companies', { params }),
  getById: (id) => api.get(`/companies/${id}`),
  create: (data) => api.post('/companies', data),
  update: (id, data) => api.put(`/companies/${id}`, data),
  remove: (id) => api.delete(`/companies/${id}`),
  approve: (id) => api.patch(`/companies/${id}/approve`),
  reject: (id) => api.patch(`/companies/${id}/reject`),
}
