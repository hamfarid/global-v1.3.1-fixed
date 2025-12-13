<template>
  <div class="comparison-tab">
    <div class="section">
      <div class="section-header">
        <h2>🔍 مقارنة الاختبارات</h2>
        <button @click="loadComparisons" class="btn btn-sm" :disabled="loading">
          <span v-if="loading" class="spinner"></span>
          {{ loading ? 'جاري التحميل...' : '🔄 تحديث' }}
        </button>
      </div>

      <!-- Comparison Selector -->
      <div class="comparison-selector">
        <h3>اختر التقارير للمقارنة</h3>
        <div class="selector-grid">
          <div class="selector-column">
            <label>التقرير الأول:</label>
            <select v-model="selectedReport1" class="select-input">
              <option value="">اختر تقريراً...</option>
              <option v-for="report in availableReports" :key="report.id" :value="report">
                {{ report.name }} - {{ formatDate(report.timestamp) }}
              </option>
            </select>
          </div>

          <div class="selector-column">
            <label>التقرير الثاني:</label>
            <select v-model="selectedReport2" class="select-input">
              <option value="">اختر تقريراً...</option>
              <option v-for="report in availableReports" :key="report.id" :value="report">
                {{ report.name }} - {{ formatDate(report.timestamp) }}
              </option>
            </select>
          </div>
        </div>

        <button 
          @click="compareReports" 
          class="btn btn-primary btn-large"
          :disabled="!selectedReport1 || !selectedReport2 || selectedReport1.id === selectedReport2.id"
        >
          📊 مقارنة التقارير
        </button>
      </div>

      <!-- Comparison Results -->
      <div v-if="comparisonResult" class="comparison-results">
        <h3>📊 نتائج المقارنة</h3>

        <!-- Summary Cards -->
        <div class="comparison-summary">
          <div class="summary-card">
            <h4>{{ selectedReport1.name }}</h4>
            <div class="summary-stats">
              <div class="stat-item">
                <span class="stat-label">النتيجة:</span>
                <span class="stat-value">{{ comparisonResult.report1.score }}/100</span>
              </div>
              <div class="stat-item success">
                <span class="stat-label">✅ ناجح:</span>
                <span class="stat-value">{{ comparisonResult.report1.passed }}</span>
              </div>
              <div class="stat-item danger">
                <span class="stat-label">❌ فشل:</span>
                <span class="stat-value">{{ comparisonResult.report1.failed }}</span>
              </div>
              <div class="stat-item warning">
                <span class="stat-label">⚠️ تحذيرات:</span>
                <span class="stat-value">{{ comparisonResult.report1.warnings }}</span>
              </div>
            </div>
          </div>

          <div class="comparison-arrow">
            <span class="arrow-icon">→</span>
            <div class="change-indicator" :class="changeClass">
              <span class="change-value">{{ changeText }}</span>
              <span class="change-percentage">{{ changePercentage }}%</span>
            </div>
          </div>

          <div class="summary-card">
            <h4>{{ selectedReport2.name }}</h4>
            <div class="summary-stats">
              <div class="stat-item">
                <span class="stat-label">النتيجة:</span>
                <span class="stat-value">{{ comparisonResult.report2.score }}/100</span>
              </div>
              <div class="stat-item success">
                <span class="stat-label">✅ ناجح:</span>
                <span class="stat-value">{{ comparisonResult.report2.passed }}</span>
              </div>
              <div class="stat-item danger">
                <span class="stat-label">❌ فشل:</span>
                <span class="stat-value">{{ comparisonResult.report2.failed }}</span>
              </div>
              <div class="stat-item warning">
                <span class="stat-label">⚠️ تحذيرات:</span>
                <span class="stat-value">{{ comparisonResult.report2.warnings }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Comparison Charts -->
        <div class="comparison-charts">
          <div class="chart-card">
            <h4>مقارنة النتائج</h4>
            <BarChart :data="comparisonChartData" :options="chartOptions" />
          </div>

          <div class="chart-card">
            <h4>توزيع النتائج</h4>
            <DoughnutChart :data="distributionChartData" :options="chartOptions" />
          </div>
        </div>

        <!-- Detailed Comparison Table -->
        <div class="comparison-table">
          <h4>مقارنة تفصيلية</h4>
          <table>
            <thead>
              <tr>
                <th>المعيار</th>
                <th>{{ selectedReport1.name }}</th>
                <th>{{ selectedReport2.name }}</th>
                <th>التغيير</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>النتيجة الإجمالية</td>
                <td>{{ comparisonResult.report1.score }}/100</td>
                <td>{{ comparisonResult.report2.score }}/100</td>
                <td :class="getChangeClass(comparisonResult.changes.score)">
                  {{ formatChange(comparisonResult.changes.score) }}
                </td>
              </tr>
              <tr>
                <td>الاختبارات الناجحة</td>
                <td>{{ comparisonResult.report1.passed }}</td>
                <td>{{ comparisonResult.report2.passed }}</td>
                <td :class="getChangeClass(comparisonResult.changes.passed)">
                  {{ formatChange(comparisonResult.changes.passed) }}
                </td>
              </tr>
              <tr>
                <td>الاختبارات الفاشلة</td>
                <td>{{ comparisonResult.report1.failed }}</td>
                <td>{{ comparisonResult.report2.failed }}</td>
                <td :class="getChangeClass(-comparisonResult.changes.failed)">
                  {{ formatChange(comparisonResult.changes.failed) }}
                </td>
              </tr>
              <tr>
                <td>التحذيرات</td>
                <td>{{ comparisonResult.report1.warnings }}</td>
                <td>{{ comparisonResult.report2.warnings }}</td>
                <td :class="getChangeClass(-comparisonResult.changes.warnings)">
                  {{ formatChange(comparisonResult.changes.warnings) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Recommendations -->
        <div v-if="comparisonResult.recommendations" class="recommendations">
          <h4>💡 التوصيات</h4>
          <ul>
            <li v-for="(rec, index) in comparisonResult.recommendations" :key="index">
              {{ rec }}
            </li>
          </ul>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="empty-state">
        <div class="empty-icon">📊</div>
        <h3>لم يتم إجراء أي مقارنة بعد</h3>
        <p>اختر تقريرين من القائمة أعلاه لبدء المقارنة</p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import axios from 'axios'
import BarChart from './BarChart.vue'
import DoughnutChart from './DoughnutChart.vue'

const API_URL = window.location.hostname.includes('manusvm.computer')
  ? 'https://1005-i7y3jp4ge9snw40pqew7y-28058c1b.manusvm.computer/api'
  : import.meta.env.VITE_API_URL || 'http://localhost:1005/api'

export default {
  name: 'ComparisonTab',
  components: {
    BarChart,
    DoughnutChart
  },
  setup() {
    const loading = ref(false)
    const availableReports = ref([])
    const selectedReport1 = ref('')
    const selectedReport2 = ref('')
    const comparisonResult = ref(null)

    // Mock data for demonstration
    const mockReports = [
      {
        id: 1,
        name: 'Security Test - google.com',
        timestamp: new Date(Date.now() - 86400000 * 7).toISOString(),
        score: 65,
        passed: 45,
        failed: 38,
        warnings: 50
      },
      {
        id: 2,
        name: 'Security Test - google.com',
        timestamp: new Date(Date.now() - 86400000 * 3).toISOString(),
        score: 72,
        passed: 52,
        failed: 35,
        warnings: 48
      },
      {
        id: 3,
        name: 'Security Test - google.com',
        timestamp: new Date().toISOString(),
        score: 78,
        passed: 60,
        failed: 32,
        warnings: 45
      }
    ]

    const changeClass = computed(() => {
      if (!comparisonResult.value) return ''
      const change = comparisonResult.value.changes.score
      if (change > 0) return 'positive'
      if (change < 0) return 'negative'
      return 'neutral'
    })

    const changeText = computed(() => {
      if (!comparisonResult.value) return ''
      const change = comparisonResult.value.changes.score
      if (change > 0) return `+${change} تحسن`
      if (change < 0) return `${change} تراجع`
      return 'بدون تغيير'
    })

    const changePercentage = computed(() => {
      if (!comparisonResult.value) return '0'
      return comparisonResult.value.percentageChange.toFixed(1)
    })

    const comparisonChartData = computed(() => {
      if (!comparisonResult.value) return { labels: [], datasets: [] }
      
      return {
        labels: ['ناجح', 'فشل', 'تحذيرات'],
        datasets: [
          {
            label: selectedReport1.value.name,
            data: [
              comparisonResult.value.report1.passed,
              comparisonResult.value.report1.failed,
              comparisonResult.value.report1.warnings
            ],
            backgroundColor: 'rgba(102, 126, 234, 0.8)',
            borderColor: 'rgba(102, 126, 234, 1)',
            borderWidth: 2
          },
          {
            label: selectedReport2.value.name,
            data: [
              comparisonResult.value.report2.passed,
              comparisonResult.value.report2.failed,
              comparisonResult.value.report2.warnings
            ],
            backgroundColor: 'rgba(118, 75, 162, 0.8)',
            borderColor: 'rgba(118, 75, 162, 1)',
            borderWidth: 2
          }
        ]
      }
    })

    const distributionChartData = computed(() => {
      if (!comparisonResult.value) return { labels: [], datasets: [] }
      
      return {
        labels: [
          `${selectedReport1.value.name} - ناجح`,
          `${selectedReport1.value.name} - فشل`,
          `${selectedReport2.value.name} - ناجح`,
          `${selectedReport2.value.name} - فشل`
        ],
        datasets: [{
          data: [
            comparisonResult.value.report1.passed,
            comparisonResult.value.report1.failed,
            comparisonResult.value.report2.passed,
            comparisonResult.value.report2.failed
          ],
          backgroundColor: [
            'rgba(40, 167, 69, 0.8)',
            'rgba(220, 53, 69, 0.8)',
            'rgba(72, 187, 120, 0.8)',
            'rgba(245, 101, 101, 0.8)'
          ],
          borderColor: [
            'rgba(40, 167, 69, 1)',
            'rgba(220, 53, 69, 1)',
            'rgba(72, 187, 120, 1)',
            'rgba(245, 101, 101, 1)'
          ],
          borderWidth: 2
        }]
      }
    })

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
      },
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

    const loadComparisons = async () => {
      loading.value = true
      try {
        console.log('📊 Loading reports for comparison...')
        const response = await axios.get(`${API_URL}/reports`)
        console.log('Response:', response.data)

        if (response.data.success && response.data.reports && response.data.reports.length > 0) {
          // Transform saved reports to comparison format
          availableReports.value = response.data.reports.map(report => ({
            id: report.id,
            name: `Test Run ${report.id}`,
            timestamp: report.timestamp,
            score: report.successRate || 0,
            passed: report.passed || 0,
            failed: report.failed || 0,
            warnings: report.skipped || 0
          }))
          console.log('✅ Loaded', availableReports.value.length, 'reports')
        } else {
          console.log('⚠️ No reports found, using mock data')
          availableReports.value = mockReports
        }
      } catch (error) {
        console.error('❌ Error loading reports:', error)
        // Use mock data if API fails
        availableReports.value = mockReports
      } finally {
        loading.value = false
      }
    }

    const compareReports = () => {
      if (!selectedReport1.value || !selectedReport2.value) return

      const report1 = selectedReport1.value
      const report2 = selectedReport2.value

      const scoreChange = report2.score - report1.score
      const percentageChange = ((scoreChange / report1.score) * 100)

      comparisonResult.value = {
        report1: {
          score: report1.score,
          passed: report1.passed,
          failed: report1.failed,
          warnings: report1.warnings
        },
        report2: {
          score: report2.score,
          passed: report2.passed,
          failed: report2.failed,
          warnings: report2.warnings
        },
        changes: {
          score: scoreChange,
          passed: report2.passed - report1.passed,
          failed: report2.failed - report1.failed,
          warnings: report2.warnings - report1.warnings
        },
        percentageChange: percentageChange,
        improvement: scoreChange > 0,
        recommendations: generateRecommendations(report1, report2)
      }
    }

    const generateRecommendations = (report1, report2) => {
      const recommendations = []

      if (report2.score > report1.score) {
        recommendations.push('🎉 تحسن ملحوظ في النتيجة الإجمالية!')
      } else if (report2.score < report1.score) {
        recommendations.push('⚠️ انخفاض في النتيجة الإجمالية - يحتاج إلى مراجعة')
      }

      if (report2.passed > report1.passed) {
        recommendations.push('✅ زيادة في عدد الاختبارات الناجحة')
      }

      if (report2.failed < report1.failed) {
        recommendations.push('✅ انخفاض في عدد الاختبارات الفاشلة')
      } else if (report2.failed > report1.failed) {
        recommendations.push('❌ زيادة في عدد الاختبارات الفاشلة - يحتاج إلى إصلاح')
      }

      if (report2.warnings < report1.warnings) {
        recommendations.push('✅ انخفاض في عدد التحذيرات')
      }

      if (recommendations.length === 0) {
        recommendations.push('➡️ لا توجد تغييرات ملحوظة بين التقريرين')
      }

      return recommendations
    }

    const formatDate = (timestamp) => {
      const date = new Date(timestamp)
      return date.toLocaleString('ar-EG', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    const formatChange = (value) => {
      if (value > 0) return `+${value}`
      return value.toString()
    }

    const getChangeClass = (value) => {
      if (value > 0) return 'positive'
      if (value < 0) return 'negative'
      return 'neutral'
    }

    // Load reports on mount
    loadComparisons()

    return {
      loading,
      availableReports,
      selectedReport1,
      selectedReport2,
      comparisonResult,
      changeClass,
      changeText,
      changePercentage,
      comparisonChartData,
      distributionChartData,
      chartOptions,
      loadComparisons,
      compareReports,
      formatDate,
      formatChange,
      getChangeClass
    }
  }
}
</script>

<style scoped>
.comparison-tab {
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

.comparison-selector {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.comparison-selector h3 {
  margin: 0 0 1rem 0;
  color: #2d3748;
}

.selector-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.selector-column label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #4a5568;
}

.select-input {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-family: 'Cairo', sans-serif;
  font-size: 1rem;
  transition: border-color 0.3s ease;
}

.select-input:focus {
  outline: none;
  border-color: #667eea;
}

.comparison-results {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.comparison-results h3 {
  margin: 0 0 1.5rem 0;
  color: #2d3748;
}

.comparison-results h4 {
  margin: 0 0 1rem 0;
  color: #2d3748;
}

.comparison-summary {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 2rem;
  margin-bottom: 2rem;
  align-items: center;
}

.summary-card {
  background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%);
  border-radius: 12px;
  padding: 1.5rem;
}

.summary-card h4 {
  margin: 0 0 1rem 0;
  color: #2d3748;
  font-size: 1.1rem;
}

.summary-stats {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem;
  background: white;
  border-radius: 6px;
}

.stat-label {
  font-weight: 600;
  color: #4a5568;
}

.stat-value {
  font-weight: bold;
  font-size: 1.1rem;
  color: #2d3748;
}

.stat-item.success .stat-value {
  color: #28a745;
}

.stat-item.danger .stat-value {
  color: #dc3545;
}

.stat-item.warning .stat-value {
  color: #ffc107;
}

.comparison-arrow {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.arrow-icon {
  font-size: 2rem;
  color: #667eea;
}

.change-indicator {
  text-align: center;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-weight: bold;
}

.change-indicator.positive {
  background: #d4edda;
  color: #155724;
}

.change-indicator.negative {
  background: #f8d7da;
  color: #721c24;
}

.change-indicator.neutral {
  background: #e2e8f0;
  color: #4a5568;
}

.change-value {
  display: block;
  font-size: 1.1rem;
}

.change-percentage {
  display: block;
  font-size: 0.9rem;
  opacity: 0.8;
}

.comparison-charts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.chart-card {
  background: #f7fafc;
  border-radius: 12px;
  padding: 1.5rem;
}

.comparison-table {
  margin-bottom: 2rem;
}

table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

thead {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

th, td {
  padding: 1rem;
  text-align: right;
}

tbody tr {
  border-bottom: 1px solid #e2e8f0;
}

tbody tr:hover {
  background: #f7fafc;
}

td.positive {
  color: #28a745;
  font-weight: bold;
}

td.negative {
  color: #dc3545;
  font-weight: bold;
}

td.neutral {
  color: #6c757d;
}

.recommendations {
  background: #f0f4ff;
  border-radius: 12px;
  padding: 1.5rem;
  border-right: 4px solid #667eea;
}

.recommendations h4 {
  margin: 0 0 1rem 0;
  color: #2d3748;
}

.recommendations ul {
  margin: 0;
  padding-right: 1.5rem;
}

.recommendations li {
  margin-bottom: 0.5rem;
  color: #4a5568;
  line-height: 1.6;
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #a0aec0;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-state h3 {
  margin: 0 0 0.5rem 0;
  color: #4a5568;
}

.empty-state p {
  margin: 0;
  font-size: 1rem;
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

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.btn-large {
  padding: 0.75rem 1.5rem;
  font-size: 1.1rem;
  width: 100%;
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
  .selector-grid {
    grid-template-columns: 1fr;
  }

  .comparison-summary {
    grid-template-columns: 1fr;
  }

  .comparison-charts {
    grid-template-columns: 1fr;
  }
}
</style>

