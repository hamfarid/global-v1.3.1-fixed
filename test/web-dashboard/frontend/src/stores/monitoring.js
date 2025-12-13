import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'

export const useMonitoringStore = defineStore('monitoring', () => {
  // State
  const connected = ref(false)
  const metrics = ref({
    cpu: { usage: 0, cores: 0 },
    memory: { usagePercent: 0, used: '0 GB', total: '0 GB' },
    uptime: 'N/A',
    platform: 'N/A',
    network: { bytesIn: 0, bytesOut: 0 }
  })
  const logs = ref([])
  const testHistory = ref([])
  const realtimeData = ref([])
  const refreshInterval = ref(null)
  const isRefreshing = ref(false)

  // Max data points for charts
  const MAX_DATA_POINTS = 60

  // Getters
  const cpuUsage = computed(() => metrics.value.cpu?.usage || 0)
  const memoryUsage = computed(() => metrics.value.memory?.usagePercent || 0)
  
  const chartData = computed(() => ({
    labels: realtimeData.value.map((_, i) => i),
    datasets: [
      {
        label: 'CPU %',
        data: realtimeData.value.map(d => d.cpu),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: 'Memory %',
        data: realtimeData.value.map(d => d.memory),
        borderColor: 'rgb(147, 51, 234)',
        backgroundColor: 'rgba(147, 51, 234, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  }))

  const recentLogs = computed(() => logs.value.slice(0, 50))

  const logsByType = computed(() => {
    const grouped = {}
    logs.value.forEach(log => {
      const type = log.type || 'other'
      if (!grouped[type]) grouped[type] = []
      grouped[type].push(log)
    })
    return grouped
  })

  // Actions
  async function loadMetrics() {
    try {
      const response = await api.get('/monitoring/metrics')
      if (response.data.metrics) {
        metrics.value = response.data.metrics
        addRealtimeDataPoint()
      }
    } catch (error) {
      console.error('Failed to load metrics:', error)
      // Simulate metrics for demo
      simulateMetrics()
    }
  }

  async function loadLogs(type = null) {
    try {
      const url = type ? `/monitoring/logs?type=${type}` : '/monitoring/logs'
      const response = await api.get(url)
      logs.value = response.data.logs || []
    } catch (error) {
      console.error('Failed to load logs:', error)
      // Simulate logs for demo
      simulateLogs()
    }
  }

  function addRealtimeDataPoint() {
    const dataPoint = {
      timestamp: Date.now(),
      cpu: metrics.value.cpu?.usage || Math.random() * 100,
      memory: metrics.value.memory?.usagePercent || Math.random() * 100
    }

    realtimeData.value.push(dataPoint)

    // Keep only last N data points
    if (realtimeData.value.length > MAX_DATA_POINTS) {
      realtimeData.value.shift()
    }
  }

  function simulateMetrics() {
    const baseCpu = 30 + Math.random() * 20
    const baseMemory = 40 + Math.random() * 20

    metrics.value = {
      cpu: { 
        usage: Math.round(baseCpu + (Math.random() - 0.5) * 10),
        cores: 4 
      },
      memory: { 
        usagePercent: Math.round(baseMemory + (Math.random() - 0.5) * 5),
        used: `${(baseMemory * 0.08).toFixed(1)} GB`,
        total: '8 GB'
      },
      uptime: `${Math.floor(Math.random() * 30)}d ${Math.floor(Math.random() * 24)}h`,
      platform: 'linux',
      network: {
        bytesIn: Math.floor(Math.random() * 1000000),
        bytesOut: Math.floor(Math.random() * 500000)
      }
    }

    addRealtimeDataPoint()
  }

  function simulateLogs() {
    const types = ['BACKEND', 'FRONTEND', 'TEST', 'SECURITY']
    const actions = [
      'server_start',
      'api_request',
      'test_run',
      'user_login',
      'cache_clear',
      'database_query',
      'file_upload',
      'session_created'
    ]

    logs.value = Array.from({ length: 20 }, (_, i) => ({
      id: i + 1,
      timestamp: new Date(Date.now() - i * 60000).toISOString(),
      type: types[Math.floor(Math.random() * types.length)],
      action: actions[Math.floor(Math.random() * actions.length)],
      details: { duration: Math.floor(Math.random() * 1000) + 'ms' }
    }))
  }

  function addLog(log) {
    logs.value.unshift({
      id: Date.now(),
      timestamp: new Date().toISOString(),
      ...log
    })

    // Keep only last 500 logs
    if (logs.value.length > 500) {
      logs.value.pop()
    }
  }

  function addTestResult(result) {
    testHistory.value.unshift({
      id: Date.now(),
      timestamp: new Date().toISOString(),
      ...result
    })

    // Keep only last 100 results
    if (testHistory.value.length > 100) {
      testHistory.value.pop()
    }
  }

  async function refresh() {
    isRefreshing.value = true
    try {
      await Promise.all([
        loadMetrics(),
        loadLogs()
      ])
    } finally {
      isRefreshing.value = false
    }
  }

  function startAutoRefresh(interval = 5000) {
    stopAutoRefresh()
    connected.value = true
    
    // Initial load
    refresh()

    // Set up interval
    refreshInterval.value = setInterval(() => {
      loadMetrics()
    }, interval)
  }

  function stopAutoRefresh() {
    connected.value = false
    if (refreshInterval.value) {
      clearInterval(refreshInterval.value)
      refreshInterval.value = null
    }
  }

  function clearLogs() {
    logs.value = []
  }

  function clearHistory() {
    testHistory.value = []
    realtimeData.value = []
  }

  return {
    // State
    connected,
    metrics,
    logs,
    testHistory,
    realtimeData,
    isRefreshing,

    // Getters
    cpuUsage,
    memoryUsage,
    chartData,
    recentLogs,
    logsByType,

    // Actions
    loadMetrics,
    loadLogs,
    addLog,
    addTestResult,
    refresh,
    startAutoRefresh,
    stopAutoRefresh,
    clearLogs,
    clearHistory
  }
})

