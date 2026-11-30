import api from './api.js'

export const skillService = {
  getAll: () => api.get('/skills'),
}
