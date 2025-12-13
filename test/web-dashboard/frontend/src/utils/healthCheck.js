import api from '@/services/api'
import { APP_CONFIG } from './constants'

/**
 * Health check utility
 */
export const healthCheck = {
  /**
   * Check API health
   */
  async checkAPI() {
    try {
      const response = await api.get('/health')
      return {
        status: 'healthy',
        data: response.data,
        timestamp: new Date().toISOString()
      }
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
        timestamp: new Date().toISOString()
      }
    }
  },

  /**
   * Check frontend health
   */
  checkFrontend() {
    return {
      status: 'healthy',
      version: APP_CONFIG.VERSION,
      timestamp: new Date().toISOString(),
      checks: {
        vue: typeof window !== 'undefined' && window.Vue !== undefined,
        router: typeof window !== 'undefined' && window.location !== undefined,
        localStorage: typeof Storage !== 'undefined',
        fetch: typeof fetch !== 'undefined'
      }
    }
  },

  /**
   * Run all health checks
   */
  async runAll() {
    const [apiHealth, frontendHealth] = await Promise.all([
      this.checkAPI(),
      Promise.resolve(this.checkFrontend())
    ])

    return {
      api: apiHealth,
      frontend: frontendHealth,
      overall: apiHealth.status === 'healthy' && frontendHealth.status === 'healthy' 
        ? 'healthy' 
        : 'degraded',
      timestamp: new Date().toISOString()
    }
  }
}

export default healthCheck

