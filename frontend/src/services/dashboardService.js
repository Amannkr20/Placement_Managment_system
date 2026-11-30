import api from './api.js'

export const dashboardService = {
  getSummary: () => api.get('/dashboard/summary'),
  getDeptStats: () => api.get('/dashboard/dept-stats'),
  getCompanyStats: () => api.get('/dashboard/company-stats'),
  getRecentApplications: () => api.get('/dashboard/recent-applications'),
}
