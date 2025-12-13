import axios from 'axios'

// API Configuration - Use same hostname as frontend but with backend port
const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL
  }
  // Use current hostname to support network access
  const hostname = window.location.hostname
  return `http://${hostname}:1005/api`
}

const API_BASE_URL = getApiBaseUrl()

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if exists
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // Add request timestamp for debugging
    config.metadata = { startTime: new Date() }
    
    return config
  },
  (error) => {
    // Only log in development mode
    if (import.meta.env.DEV) {
      console.error('[API] Request error:', error)
    }
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // Calculate response time
    if (response.config.metadata?.startTime) {
      const duration = new Date() - response.config.metadata.startTime
      // Only log in development mode
      if (import.meta.env.DEV) {
        console.debug(`[API] ${response.config.method?.toUpperCase()} ${response.config.url} - ${duration}ms`)
      }
    }
    
    return response
  },
  (error) => {
    // Handle different error types
    if (error.response) {
      // Server responded with error status
      const status = error.response.status
      const message = error.response.data?.message || error.response.data?.error
      
      switch (status) {
        case 401:
          console.error('Unauthorized - redirecting to login')
          localStorage.removeItem('auth_token')
          window.location.href = '/login'
          break
        case 403:
          console.error('Forbidden access')
          break
        case 404:
          console.error('Resource not found')
          break
        case 429:
          console.error('Too many requests - rate limited')
          break
        case 500:
          console.error('Server error')
          break
        default:
          console.error(`API Error ${status}:`, message)
      }
      
      return Promise.reject(new Error(message || `خطأ ${status}`))
    } else if (error.request) {
      // Request made but no response
      // Only log in development mode to reduce console noise
      if (import.meta.env.DEV) {
        console.warn('[API] Network error - no response received', {
          url: error.config?.url,
          method: error.config?.method,
          timeout: error.config?.timeout
        })
      }
      return Promise.reject(new Error('خطأ في الشبكة - لا يمكن الوصول إلى الخادم'))
    } else {
      // Request setup error
      if (import.meta.env.DEV) {
        console.error('[API] Request setup error:', error.message)
      }
      return Promise.reject(error)
    }
  }
)

// API Methods
export const apiService = {
  // Health check
  health: () => api.get('/health'),
  
  // Tests
  getTests: () => api.get('/tests'),
  getTest: (id) => api.get(`/tests/${id}`),
  runTest: (id, targetUrl) => api.post(`/run-test/${id}`, { targetUrl }),
  runAllTests: (targetUrl) => api.post('/run-all-tests', { targetUrl }),
  
  // Analysis
  analyze: (targetUrl) => api.post('/analysis/comprehensive', { targetUrl }),
  
  // Reports
  getReports: () => api.get('/reports'),
  getReport: (id) => api.get(`/reports/${id}`),
  saveReport: (data) => api.post('/reports', data),
  deleteReport: (id) => api.delete(`/reports/${id}`),
  
  // VPN
  vpnConnect: (vpnType, config) => api.post('/vpn/connect', { vpnType, config }),
  vpnDisconnect: () => api.post('/vpn/disconnect'),
  vpnStatus: () => api.get('/vpn/status'),
  
  // Monitoring
  getMonitoringMetrics: () => api.get('/monitoring/metrics'),
  getMonitoringLogs: (type) => api.get('/monitoring/logs', { params: { type } }),
  
  // Comparison
  getComparisons: () => api.get('/comparisons'),
  createComparison: (report1Id, report2Id) => 
    api.post('/comparisons', { report1Id, report2Id }),
  
  // Intelligent Report
  generateIntelligentReport: (data) => api.post('/intelligent-report', data),
  
  // Stats
  getStats: () => api.get('/stats')
}

export default api

