/**
 * Application Verification Utility
 * Checks if all required components and configurations are in place
 */

export const verification = {
  /**
   * Verify all required components are exported
   */
  checkComponents() {
    const checks = {
      ui: [
        'Button', 'Card', 'Input', 'Textarea', 'Select',
        'Badge', 'Progress', 'Alert', 'Spinner', 'Dialog',
        'Toast', 'Toaster', 'Tabs', 'Separator', 'Switch', 'Label'
      ],
      dashboard: [
        'StatsCard', 'TestCard', 'VpnControl',
        'AnalysisResults', 'ExportDialog'
      ],
      charts: ['ChartWrapper']
    }

    const results = {}
    
    try {
      // Check UI components
      const uiComponents = require('@/components/ui')
      checks.ui.forEach(comp => {
        results[`ui.${comp}`] = !!uiComponents[comp]
      })

      // Check dashboard components
      const dashboardComponents = require('@/components/dashboard')
      checks.dashboard.forEach(comp => {
        results[`dashboard.${comp}`] = !!dashboardComponents[comp]
      })

      // Check chart components
      const chartComponents = require('@/components/charts')
      checks.charts.forEach(comp => {
        results[`charts.${comp}`] = !!chartComponents[comp]
      })
    } catch (error) {
      console.warn('Component verification failed:', error)
    }

    return results
  },

  /**
   * Verify all stores are available
   */
  checkStores() {
    const stores = [
      'tests', 'notifications', 'vpn', 'settings', 'monitoring'
    ]

    const results = {}
    
    try {
      const storeModule = require('@/stores')
      stores.forEach(store => {
        const storeName = `use${store.charAt(0).toUpperCase() + store.slice(1)}Store`
        results[store] = typeof storeModule[storeName] === 'function'
      })
    } catch (error) {
      console.warn('Store verification failed:', error)
    }

    return results
  },

  /**
   * Verify environment configuration
   */
  checkEnvironment() {
    return {
      apiUrl: !!import.meta.env.VITE_API_URL,
      nodeEnv: import.meta.env.MODE,
      dev: import.meta.env.DEV,
      prod: import.meta.env.PROD
    }
  },

  /**
   * Verify routes are configured
   */
  checkRoutes() {
    const requiredRoutes = [
      '/', '/tests', '/reports', '/monitoring',
      '/comparison', '/settings', '/help'
    ]

    // This would need router instance
    return {
      routes: requiredRoutes,
      note: 'Route verification requires router instance'
    }
  },

  /**
   * Run all verification checks
   */
  runAll() {
    return {
      components: this.checkComponents(),
      stores: this.checkStores(),
      environment: this.checkEnvironment(),
      routes: this.checkRoutes(),
      timestamp: new Date().toISOString()
    }
  }
}

export default verification

