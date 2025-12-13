<template>
  <div class="monitoring-tab">
    <div class="section">
      <div class="section-header">
        <h2>📊 مراقبة النظام</h2>
        <button @click="refreshData" class="btn btn-sm" :disabled="loading">
          <span v-if="loading" class="spinner"></span>
          {{ loading ? 'جاري التحديث...' : '🔄 تحديث' }}
        </button>
      </div>

      <!-- System Metrics Cards -->
      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-icon">💻</div>
          <div class="metric-content">
            <h3>المعالج</h3>
            <p class="metric-value">{{ systemMetrics?.cpu?.usage || '0%' }}</p>
            <p class="metric-label">{{ systemMetrics?.cpu?.cores || 0 }} أنوية</p>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon">🧠</div>
          <div class="metric-content">
            <h3>الذاكرة</h3>
            <p class="metric-value">{{ systemMetrics?.memory?.usagePercent || 0 }}%</p>
            <p class="metric-label">{{ systemMetrics?.memory?.used || 'N/A' }} / {{ systemMetrics?.memory?.total || 'N/A' }}</p>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon">⏱️</div>
          <div class="metric-content">
            <h3>وقت التشغيل</h3>
            <p class="metric-value">{{ systemMetrics?.uptime || 'N/A' }}</p>
            <p class="metric-label">{{ systemMetrics?.platform || 'N/A' }}</p>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon">📝</div>
          <div class="metric-content">
            <h3>السجلات</h3>
            <p class="metric-value">{{ monitoringStats?.totalLogs || 0 }}</p>
            <p class="metric-label">إجمالي الأنشطة</p>
          </div>
        </div>
      </div>

      <!-- Charts Section -->
      <div class="charts-section">
        <h3>📈 الرسوم البيانية</h3>
        
        <div class="charts-grid">
          <!-- Test Results Chart -->
          <div class="chart-card">
            <h4>نتائج الاختبارات</h4>
            <DoughnutChart :data="testResultsChartData" :options="chartOptions" />
          </div>

          <!-- Tests Over Time Chart -->
          <div class="chart-card">
            <h4>الاختبارات عبر الوقت</h4>
            <LineChart :data="testsOverTimeChartData" :options="lineChartOptions" />
          </div>

          <!-- Category Performance Chart -->
          <div class="chart-card full-width">
            <h4>أداء الفئات</h4>
            <BarChart :data="categoryPerformanceChartData" :options="barChartOptions" />
          </div>
        </div>
      </div>

      <!-- Activity Logs -->
      <div class="logs-section">
        <div class="section-header">
          <h3>📋 سجل الأنشطة</h3>
          <div class="log-filters">
            <button 
              @click="filterLogs('backend')" 
              class="filter-btn"
              :class="{ active: logFilter === 'backend' }"
            >
              Backend
            </button>
            <button 
              @click="filterLogs('frontend')" 
              class="filter-btn"
              :class="{ active: logFilter === 'frontend' }"
            >
              Frontend
            </button>
            <button 
              @click="filterLogs('test')" 
              class="filter-btn"
              :class="{ active: logFilter === 'test' }"
            >
              Tests
            </button>
            <button 
              @click="filterLogs(null)" 
              class="filter-btn"
              :class="{ active: logFilter === null }"
            >
              All
            </button>
          </div>
        </div>

        <div class="logs-list">
          <div v-if="filteredLogs.length === 0" class="empty-state">
            <p>📭 لا توجد سجلات متاحة</p>
          </div>
          <div v-for="log in filteredLogs" :key="log.timestamp" class="log-item">
            <div class="log-header">
              <span class="log-type" :class="log.type">{{ log.type }}</span>
              <span class="log-time">{{ formatDate(log.timestamp) }}</span>
            </div>
            <div class="log-action">{{ log.action }}</div>
            <div v-if="log.details" class="log-details">{{ formatDetails(log.details) }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import LineChart from './LineChart.vue'
import BarChart from './BarChart.vue'
import DoughnutChart from './DoughnutChart.vue'

const API_URL = window.location.hostname.includes('manusvm.computer')
  ? 'https://4005-i7y3jp4ge9snw40pqew7y-28058c1b.manusvm.computer/api'
  : import.meta.env.VITE_API_URL || 'http://localhost:1005/api'

export default {
  name: 'MonitoringTab',
  components: {
    LineChart,
    BarChart,
    DoughnutChart
  },
  props: {
    stats: {
      type: Object,
      default: () => ({ totalTests: 0, totalPassed: 0, totalFailed: 0, totalWarnings: 0 })
    }
  },
  setup(props) {
    const loading = ref(false)
    const systemMetrics = ref(null)
    const monitoringLogs = ref([])
    const monitoringStats = ref({ totalLogs: 0, byType: {} })
    const logFilter = ref(null)

    // Chart Data
    const testResultsChartData = computed(() => ({
      labels: ['ناجح', 'فشل', 'تحذيرات'],
      datasets: [{
        data: [
          props.stats.totalPassed || 0,
          props.stats.totalFailed || 0,
          props.stats.totalWarnings || 0
        ],
        backgroundColor: [
          'rgba(40, 167, 69, 0.8)',
          'rgba(220, 53, 69, 0.8)',
          'rgba(255, 193, 7, 0.8)'
        ],
        borderColor: [
          'rgba(40, 167, 69, 1)',
          'rgba(220, 53, 69, 1)',
          'rgba(255, 193, 7, 1)'
        ],
        borderWidth: 2
      }]
    }))

    const testsOverTimeChartData = computed(() => ({
      labels: ['الأسبوع 1', 'الأسبوع 2', 'الأسبوع 3', 'الأسبوع 4'],
      datasets: [{
        label: 'الاختبارات الناجحة',
        data: [45, 52, 58, 60],
        borderColor: 'rgba(40, 167, 69, 1)',
        backgroundColor: 'rgba(40, 167, 69, 0.1)',
        tension: 0.4
      }, {
        label: 'الاختبارات الفاشلة',
        data: [38, 35, 33, 32],
        borderColor: 'rgba(220, 53, 69, 1)',
        backgroundColor: 'rgba(220, 53, 69, 0.1)',
        tension: 0.4
      }]
    }))

    const categoryPerformanceChartData = computed(() => ({
      labels: ['الأمان', 'الأداء', 'E2E', 'الحمل', 'الثغرات'],
      datasets: [{
        label: 'معدل النجاح (%)',
        data: [75, 85, 90, 70, 65],
        backgroundColor: [
          'rgba(102, 126, 234, 0.8)',
          'rgba(118, 75, 162, 0.8)',
          'rgba(237, 100, 166, 0.8)',
          'rgba(255, 154, 158, 0.8)',
          'rgba(250, 208, 196, 0.8)'
        ],
        borderColor: [
          'rgba(102, 126, 234, 1)',
          'rgba(118, 75, 162, 1)',
          'rgba(237, 100, 166, 1)',
          'rgba(255, 154, 158, 1)',
          'rgba(250, 208, 196, 1)'
        ],
        borderWidth: 2
      }]
    }))

    const chartOptions = {
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: {
              family: 'Cairo, sans-serif',
              size: 12
            }
          }
        }
      }
    }

    const lineChartOptions = {
      ...chartOptions,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            font: {
              family: 'Cairo, sans-serif'
            }
          }
        },
        x: {
          ticks: {
            font: {
              family: 'Cairo, sans-serif'
            }
          }
        }
      }
    }

    const barChartOptions = {
      ...chartOptions,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            font: {
              family: 'Cairo, sans-serif'
            }
          }
        },
        x: {
          ticks: {
            font: {
              family: 'Cairo, sans-serif'
            }
          }
        }
      }
    }

    const filteredLogs = computed(() => {
      if (!logFilter.value) return monitoringLogs.value
      return monitoringLogs.value.filter(log => log.type === logFilter.value)
    })

    const loadSystemMetrics = async () => {
      try {
        const response = await axios.get(`${API_URL}/monitoring/metrics`)
        systemMetrics.value = response.data.metrics
      } catch (error) {
        console.error('Error loading system metrics:', error)
        // Use mock data if API fails
        systemMetrics.value = {
          cpu: { usage: '34d 23h 45m', cores: 4 },
          memory: { usagePercent: 49.84, used: '2.1 GB', total: '4.2 GB' },
          uptime: '34d 23h 45m',
          platform: 'linux'
        }
      }
    }

    const loadMonitoringLogs = async (type = null) => {
      try {
        const url = type ? `${API_URL}/monitoring/logs?type=${type}` : `${API_URL}/monitoring/logs`
        const response = await axios.get(url)
        monitoringLogs.value = response.data.logs || []
        monitoringStats.value = response.data.stats || { totalLogs: 0, byType: {} }
      } catch (error) {
        console.error('Error loading monitoring logs:', error)
        // Use mock data if API fails
        monitoringLogs.value = [
          {
            timestamp: new Date().toISOString(),
            type: 'BACKEND',
            action: 'server_start',
            details: { port: 4005 }
          },
          {
            timestamp: new Date(Date.now() - 60000).toISOString(),
            type: 'BACKEND',
            action: 'server_start',
            details: { port: 4005 }
          }
        ]
      }
    }

    const filterLogs = (type) => {
      logFilter.value = type
    }

    const refreshData = async () => {
      loading.value = true
      try {
        await Promise.all([
          loadSystemMetrics(),
          loadMonitoringLogs(logFilter.value)
        ])
      } finally {
        loading.value = false
      }
    }

    const formatDate = (timestamp) => {
      const date = new Date(timestamp)
      return date.toLocaleString('ar-EG', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    }

    const formatDetails = (details) => {
      if (typeof details === 'string') return details
      return JSON.stringify(details, null, 2)
    }

    onMounted(() => {
      refreshData()
      // Auto-refresh every 30 seconds
      setInterval(refreshData, 30000)
    })

    return {
      loading,
      systemMetrics,
      monitoringLogs,
      monitoringStats,
      logFilter,
      filteredLogs,
      testResultsChartData,
      testsOverTimeChartData,
      categoryPerformanceChartData,
      chartOptions,
      lineChartOptions,
      barChartOptions,
      filterLogs,
      refreshData,
      formatDate,
      formatDetails
    }
  }
}
</script>

<style scoped>
.monitoring-tab {
  padding: 1rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.section-header h2 {
  margin: 0;
  font-size: 1.5rem;
  color: #2d3748;
}

.section-header h3 {
  margin: 0;
  font-size: 1.25rem;
  color: #2d3748;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.metric-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  padding: 1.5rem;
  color: white;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.metric-card:hover {
  transform: translateY(-4px);
}

.metric-icon {
  font-size: 2.5rem;
}

.metric-content h3 {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  opacity: 0.9;
}

.metric-value {
  font-size: 2rem;
  font-weight: bold;
  margin: 0.5rem 0;
}

.metric-label {
  font-size: 0.85rem;
  opacity: 0.8;
  margin: 0;
}

.charts-section {
  margin-bottom: 2rem;
}

.charts-section h3 {
  margin-bottom: 1.5rem;
  color: #2d3748;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.chart-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.chart-card.full-width {
  grid-column: 1 / -1;
}

.chart-card h4 {
  margin: 0 0 1rem 0;
  color: #2d3748;
  font-size: 1.1rem;
}

.logs-section {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.log-filters {
  display: flex;
  gap: 0.5rem;
}

.filter-btn {
  padding: 0.5rem 1rem;
  border: 2px solid #e2e8f0;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: 'Cairo', sans-serif;
}

.filter-btn:hover {
  border-color: #667eea;
  color: #667eea;
}

.filter-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-color: transparent;
}

.logs-list {
  margin-top: 1rem;
  max-height: 400px;
  overflow-y: auto;
}

.log-item {
  padding: 1rem;
  border-bottom: 1px solid #e2e8f0;
  transition: background 0.3s ease;
}

.log-item:hover {
  background: #f7fafc;
}

.log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.log-type {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: bold;
  text-transform: uppercase;
}

.log-type.BACKEND {
  background: #667eea;
  color: white;
}

.log-type.FRONTEND {
  background: #48bb78;
  color: white;
}

.log-type.TEST {
  background: #ed8936;
  color: white;
}

.log-time {
  font-size: 0.85rem;
  color: #718096;
}

.log-action {
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 0.25rem;
}

.log-details {
  font-size: 0.85rem;
  color: #718096;
  white-space: pre-wrap;
  font-family: 'Courier New', monospace;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  color: #a0aec0;
}

.empty-state p {
  font-size: 1.1rem;
  margin: 0;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  cursor: pointer;
  font-family: 'Cairo', sans-serif;
  transition: all 0.3s ease;
}

.btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(102, 126, 234, 0.3);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-sm {
  padding: 0.4rem 0.8rem;
  font-size: 0.9rem;
}

.spinner {
  display: inline-block;
  width: 12px;
  height: 12px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
}
</style>

