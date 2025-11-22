import axios from 'axios'

// Use environment variable for API URL, fallback to localhost for development
// In Docker, nginx proxies /api to backend, so we use relative URL
// import.meta.env.VITE_API_URL is set at build time by Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || (typeof window !== 'undefined' ? '' : 'http://localhost:8000')

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Movies API
export const moviesAPI = {
  getAll: (params = {}) => api.get('/api/movies', { params }),
  getById: (id) => api.get(`/api/movies/${id}`),
  create: (data) => api.post('/api/movies', data),
  update: (id, data) => api.put(`/api/movies/${id}`, data),
  delete: (id) => api.delete(`/api/movies/${id}`),
}

// TV Shows API
export const tvShowsAPI = {
  getAll: (params = {}) => api.get('/api/tvshows', { params }),
  getById: (id) => api.get(`/api/tvshows/${id}`),
  create: (data) => api.post('/api/tvshows', data),
  update: (id, data) => api.put(`/api/tvshows/${id}`, data),
  delete: (id) => api.delete(`/api/tvshows/${id}`),
}

// Reviews API
export const reviewsAPI = {
  create: (data) => api.post('/api/reviews', data),
  getByContent: (contentType, contentId) => 
    api.get(`/api/reviews/${contentType}/${contentId}`),
}

// Recommendations API
export const recommendationsAPI = {
  getAll: () => api.get('/api/recommendations'),
  getTimeEstimate: (tvshowId) => 
    api.get(`/api/tvshows/${tvshowId}/time-estimate`),
}

export default api

