<template>
  <div class="errors-page">
    <div class="errors-header">
      <h2>🚨 سجل الأخطاء</h2>
      <div class="header-actions">
        <button @click="refreshErrors" class="btn-refresh" :disabled="loading">
          <span v-if="!loading">🔄 تحديث</span>
          <span v-else>⏳ جاري التحديث...</span>
        </button>
        <button @click="clearErrors" class="btn-clear" :disabled="loading">
          🗑️ مسح السجل
        </button>
      </div>
    </div>

    <!-- Statistics -->
    <div class="stats-grid" v-if="stats">
      <div class="stat-card">
        <div class="stat-icon">📊</div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.total || 0 }}</div>
          <div class="stat-label">إجمالي الأخطاء</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">⚠️</div>
        <div class="stat-content">
          <div class="stat-value">{{ Object.keys(stats.byType || {}).length }}</div>
          <div class="stat-label">أنواع الأخطاء</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">🔢</div>
        <div class="stat-content">
          <div class="stat-value">{{ Object.keys(stats.byCode || {}).length }}</div>
          <div class="stat-label">رموز الحالة</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">📅</div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.recent?.length || 0 }}</div>
          <div class="stat-label">الأخطاء الأخيرة</div>
        </div>
      </div>
    </div>

    <!-- Error Types Chart -->
    <div class="chart-section" v-if="stats && Object.keys(stats.byType || {}).length > 0">
      <h3>📈 توزيع الأخطاء حسب النوع</h3>
      <div class="error-types">
        <div v-for="(count, type) in stats.byType" :key="type" class="error-type-item">
          <div class="error-type-label">{{ type }}</div>
          <div class="error-type-bar">
            <div class="error-type-fill" :style="{ width: getPercentage(count, stats.total) + '%' }"></div>
          </div>
          <div class="error-type-count">{{ count }}</div>
        </div>
      </div>
    </div>

    <!-- Status Codes Chart -->
    <div class="chart-section" v-if="stats && Object.keys(stats.byCode || {}).length > 0">
      <h3>🔢 توزيع الأخطاء حسب رمز الحالة</h3>
      <div class="error-codes">
        <div v-for="(count, code) in stats.byCode" :key="code" class="error-code-item">
          <div class="error-code-badge" :class="getCodeClass(code)">{{ code }}</div>
          <div class="error-code-bar">
            <div class="error-code-fill" :style="{ width: getPercentage(count, stats.total) + '%' }"></div>
          </div>
          <div class="error-code-count">{{ count }}</div>
        </div>
      </div>
    </div>

    <!-- Recent Errors -->
    <div class="recent-errors">
      <h3>📋 الأخطاء الأخيرة</h3>
      <div v-if="loading" class="loading">⏳ جاري التحميل...</div>
      <div v-else-if="recentErrors.length === 0" class="no-errors">
        ✅ لا توجد أخطاء مسجلة
      </div>
      <div v-else class="errors-list">
        <div v-for="(error, index) in recentErrors" :key="index" class="error-item">
          <div class="error-header">
            <span class="error-timestamp">{{ formatTimestamp(error.timestamp) }}</span>
            <span class="error-code-badge" :class="getCodeClass(error.statusCode)">
              {{ error.statusCode }}
            </span>
            <span class="error-type-badge">{{ error.code || 'UNKNOWN' }}</span>
          </div>
          <div class="error-message">{{ error.message }}</div>
          <div v-if="error.context" class="error-context">
            <strong>السياق:</strong> {{ JSON.stringify(error.context) }}
          </div>
          <div v-if="error.stack" class="error-stack">
            <button @click="toggleStack(index)" class="btn-toggle-stack">
              {{ expandedStacks.includes(index) ? '▼ إخفاء' : '▶ عرض' }} Stack Trace
            </button>
            <pre v-if="expandedStacks.includes(index)" class="stack-trace">{{ error.stack }}</pre>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';

export default {
  name: 'ErrorsPage',
  setup() {
    const stats = ref(null);
    const recentErrors = ref([]);
    const loading = ref(false);
    const expandedStacks = ref([]);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:1005/api';

    const fetchStats = async () => {
      try {
        const response = await fetch(`${API_URL}/errors/stats`);
        const data = await response.json();
        if (data.success) {
          stats.value = data.data;
        }
      } catch (error) {
        console.error('Failed to fetch error stats:', error);
      }
    };

    const fetchRecentErrors = async () => {
      try {
        const response = await fetch(`${API_URL}/errors/recent?limit=50`);
        const data = await response.json();
        if (data.success) {
          recentErrors.value = data.data;
        }
      } catch (error) {
        console.error('Failed to fetch recent errors:', error);
      }
    };

    const refreshErrors = async () => {
      loading.value = true;
      await Promise.all([fetchStats(), fetchRecentErrors()]);
      loading.value = false;
    };

    const clearErrors = async () => {
      if (!confirm('هل أنت متأكد من مسح جميع سجلات الأخطاء؟')) return;

      loading.value = true;
      try {
        const response = await fetch(`${API_URL}/errors/clear`, { method: 'DELETE' });
        const data = await response.json();
        if (data.success) {
          alert('✅ تم مسح سجلات الأخطاء بنجاح');
          await refreshErrors();
        }
      } catch (error) {
        alert('❌ فشل مسح سجلات الأخطاء');
      } finally {
        loading.value = false;
      }
    };

    const getPercentage = (count, total) => {
      return total > 0 ? Math.round((count / total) * 100) : 0;
    };

    const getCodeClass = (code) => {
      const c = parseInt(code);
      if (c >= 500) return 'code-5xx';
      if (c >= 400) return 'code-4xx';
      if (c >= 300) return 'code-3xx';
      return 'code-2xx';
    };

    const formatTimestamp = (timestamp) => {
      return new Date(timestamp).toLocaleString('ar-EG');
    };

    const toggleStack = (index) => {
      const idx = expandedStacks.value.indexOf(index);
      if (idx > -1) {
        expandedStacks.value.splice(idx, 1);
      } else {
        expandedStacks.value.push(index);
      }
    };

    onMounted(() => {
      refreshErrors();
    });

    return {
      stats,
      recentErrors,
      loading,
      expandedStacks,
      refreshErrors,
      clearErrors,
      getPercentage,
      getCodeClass,
      formatTimestamp,
      toggleStack
    };
  }
};
</script>

<style scoped>
.errors-page {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.errors-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.errors-header h2 {
  margin: 0;
  color: #e74c3c;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.btn-refresh, .btn-clear {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s;
}

.btn-refresh {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-refresh:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.btn-clear {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

.btn-clear:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(245, 87, 108, 0.4);
}

.btn-refresh:disabled, .btn-clear:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  transition: transform 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-icon {
  font-size: 40px;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #2c3e50;
}

.stat-label {
  font-size: 14px;
  color: #7f8c8d;
}

.chart-section {
  background: white;
  border-radius: 12px;
  padding: 25px;
  margin-bottom: 30px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.chart-section h3 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #2c3e50;
}

.error-types, .error-codes {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.error-type-item, .error-code-item {
  display: grid;
  grid-template-columns: 200px 1fr 80px;
  align-items: center;
  gap: 15px;
}

.error-type-label {
  font-weight: 600;
  color: #34495e;
}

.error-type-bar, .error-code-bar {
  background: #ecf0f1;
  border-radius: 10px;
  height: 30px;
  overflow: hidden;
}

.error-type-fill {
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  height: 100%;
  transition: width 0.5s;
}

.error-code-fill {
  background: linear-gradient(90deg, #f093fb 0%, #f5576c 100%);
  height: 100%;
  transition: width 0.5s;
}

.error-type-count, .error-code-count {
  text-align: center;
  font-weight: bold;
  color: #2c3e50;
}

.error-code-badge {
  padding: 5px 15px;
  border-radius: 20px;
  font-weight: bold;
  text-align: center;
  color: white;
}

.code-2xx { background: #27ae60; }
.code-3xx { background: #f39c12; }
.code-4xx { background: #e67e22; }
.code-5xx { background: #e74c3c; }

.recent-errors {
  background: white;
  border-radius: 12px;
  padding: 25px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.recent-errors h3 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #2c3e50;
}

.loading, .no-errors {
  text-align: center;
  padding: 40px;
  font-size: 18px;
  color: #7f8c8d;
}

.errors-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.error-item {
  background: #f8f9fa;
  border-left: 4px solid #e74c3c;
  border-radius: 8px;
  padding: 15px;
}

.error-header {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.error-timestamp {
  color: #7f8c8d;
  font-size: 13px;
}

.error-type-badge {
  background: #34495e;
  color: white;
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.error-message {
  color: #2c3e50;
  font-weight: 600;
  margin-bottom: 10px;
}

.error-context {
  background: #ecf0f1;
  padding: 10px;
  border-radius: 5px;
  font-size: 13px;
  margin-bottom: 10px;
}

.btn-toggle-stack {
  background: #3498db;
  color: white;
  border: none;
  padding: 5px 15px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 12px;
  margin-bottom: 10px;
}

.stack-trace {
  background: #2c3e50;
  color: #ecf0f1;
  padding: 15px;
  border-radius: 5px;
  overflow-x: auto;
  font-size: 12px;
  line-height: 1.5;
}
</style>

