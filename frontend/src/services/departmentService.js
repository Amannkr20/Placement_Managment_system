import api from './api.js'

export const departmentService = {
  getAll: () => api.get('/departments'),
}
