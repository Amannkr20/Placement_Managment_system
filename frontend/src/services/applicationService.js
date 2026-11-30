import api from './api.js'

export const applicationService = {
  getAll: (params) => api.get('/applications', { params }),
  apply: (jobId) => api.post('/applications', { job_id: jobId }),
  updateStatus: (id, status, remarks) =>
    api.patch(`/applications/${id}/status`, { status, remarks }),
  withdraw: (id) => api.patch(`/applications/${id}/withdraw`),
  getHistory: (id) => api.get(`/applications/${id}/history`),
  getMyApplications: (params) => api.get('/applications/my', { params }),
}
