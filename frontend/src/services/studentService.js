import api from './api.js'

export const studentService = {
  getAll: (params) => api.get('/students', { params }),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  remove: (id) => api.delete(`/students/${id}`),
  uploadResume: (id, file) => {
    const fd = new FormData()
    fd.append('resume', file)
    return api.post(`/students/${id}/resume`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  importCSV: (file) => {
    const fd = new FormData()
    fd.append('file', file)
    return api.post('/students/import', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}
