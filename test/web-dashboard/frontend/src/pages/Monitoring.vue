<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useMonitoringStore } from '@/stores/monitoring'
import {
  Activity,
  Cpu,
  HardDrive,
  Clock,
  Wifi,
  WifiOff,
  RefreshCw,
  Trash2,
  Server,
  Terminal,
  Play,
  Pause
} from 'lucide-vue-next'
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Progress,
  Spinner,
  Separator,
  ScrollArea
} from '@/components/ui'
import { ChartWrapper } from '@/components/charts'

const monitoringStore = useMonitoringStore()

// State
const autoRefresh = ref(true)
const activeLogFilter = ref(null)

// Computed
const filteredLogs = computed(() => {
  if (!activeLogFilter.value) return monitoringStore.recentLogs
  return monitoringStore.logs.filter(log => log.type === activeLogFilter.value)
})

const logFilters = ['BACKEND', 'FRONTEND', 'TEST', 'SECURITY']

// Methods
function toggleAutoRefresh() {
  autoRefresh.value = !autoRefresh.value
  if (autoRefresh.value) {
    monitoringStore.startAutoRefresh(3000)
  } else {
    monitoringStore.stopAutoRefresh()
  }
}

function setLogFilter(filter) {
  activeLogFilter.value = activeLogFilter.value === filter ? null : filter
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleString('ar-SA', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

function getLogTypeColor(type) {
  const colors = {
    BACKEND: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    FRONTEND: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    TEST: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    SECURITY: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
  }
  return colors[type] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
}

// Lifecycle
onMounted(() => {
  if (autoRefresh.value) {
    monitoringStore.startAutoRefresh(3000)
  }
})

onUnmounted(() => {
  monitoringStore.stopAutoRefresh()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold flex items-center gap-2">
          <Activity class="h-6 w-6" />
          المراقبة الحية
        </h1>
        <p class="text-muted-foreground mt-1">
          مراقبة أداء النظام والموارد في الوقت الفعلي
        </p>
      </div>
      
      <div class="flex items-center gap-2">
        <Badge :variant="monitoringStore.connected ? 'success' : 'secondary'">
          <Wifi v-if="monitoringStore.connected" class="h-3 w-3 ml-1" />
          <WifiOff v-else class="h-3 w-3 ml-1" />
          {{ monitoringStore.connected ? 'متصل' : 'غير متصل' }}
        </Badge>
        
        <Button 
          variant="outline" 
          size="sm" 
          @click="toggleAutoRefresh"
        >
          <Play v-if="!autoRefresh" class="h-4 w-4 ml-2" />
          <Pause v-else class="h-4 w-4 ml-2" />
          {{ autoRefresh ? 'إيقاف' : 'تشغيل' }}
        </Button>
        
        <Button 
          variant="outline" 
          size="sm"
          @click="monitoringStore.refresh()"
          :disabled="monitoringStore.isRefreshing"
        >
          <RefreshCw :class="['h-4 w-4', monitoringStore.isRefreshing && 'animate-spin']" />
        </Button>
      </div>
    </div>

    <!-- Metrics Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- CPU -->
      <Card>
        <CardContent class="p-4">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-2">
              <div class="p-2 rounded-full bg-primary/10">
                <Cpu class="h-4 w-4 text-primary" />
              </div>
              <span class="text-sm font-medium">المعالج</span>
            </div>
            <span class="text-2xl font-bold">
              {{ monitoringStore.cpuUsage }}%
            </span>
          </div>
          <Progress 
            :value="monitoringStore.cpuUsage" 
            :max="100"
            :variant="monitoringStore.cpuUsage > 80 ? 'destructive' : 
                     monitoringStore.cpuUsage > 60 ? 'warning' : 'default'"
          />
          <p class="text-xs text-muted-foreground mt-2">
            {{ monitoringStore.metrics.cpu?.cores || 0 }} أنوية
          </p>
        </CardContent>
      </Card>

      <!-- Memory -->
      <Card>
        <CardContent class="p-4">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-2">
              <div class="p-2 rounded-full bg-purple-500/10">
                <HardDrive class="h-4 w-4 text-purple-500" />
              </div>
              <span class="text-sm font-medium">الذاكرة</span>
            </div>
            <span class="text-2xl font-bold">
              {{ monitoringStore.memoryUsage }}%
            </span>
          </div>
          <Progress 
            :value="monitoringStore.memoryUsage" 
            :max="100"
            :variant="monitoringStore.memoryUsage > 80 ? 'destructive' : 
                     monitoringStore.memoryUsage > 60 ? 'warning' : 'default'"
          />
          <p class="text-xs text-muted-foreground mt-2">
            {{ monitoringStore.metrics.memory?.used || 'N/A' }} / 
            {{ monitoringStore.metrics.memory?.total || 'N/A' }}
          </p>
        </CardContent>
      </Card>

      <!-- Uptime -->
      <Card>
        <CardContent class="p-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="p-2 rounded-full bg-green-500/10">
                <Clock class="h-4 w-4 text-green-500" />
              </div>
              <span class="text-sm font-medium">وقت التشغيل</span>
            </div>
          </div>
          <p class="text-2xl font-bold mt-3">
            {{ monitoringStore.metrics.uptime || 'N/A' }}
          </p>
          <p class="text-xs text-muted-foreground mt-1">
            {{ monitoringStore.metrics.platform || 'N/A' }}
          </p>
        </CardContent>
      </Card>

      <!-- Network -->
      <Card>
        <CardContent class="p-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="p-2 rounded-full bg-orange-500/10">
                <Server class="h-4 w-4 text-orange-500" />
              </div>
              <span class="text-sm font-medium">الشبكة</span>
            </div>
          </div>
          <div class="mt-3 space-y-1">
            <p class="text-sm">
              <span class="text-muted-foreground">↓ </span>
              <span class="font-medium">
                {{ formatBytes(monitoringStore.metrics.network?.bytesIn || 0) }}
              </span>
            </p>
            <p class="text-sm">
              <span class="text-muted-foreground">↑ </span>
              <span class="font-medium">
                {{ formatBytes(monitoringStore.metrics.network?.bytesOut || 0) }}
              </span>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Charts -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <ChartWrapper
        type="line"
        :data="monitoringStore.chartData"
        title="📊 استخدام الموارد (آخر 60 ثانية)"
        height="250px"
        :options="{
          scales: {
            y: {
              beginAtZero: true,
              max: 100
            }
          }
        }"
      />

      <!-- Activity Log -->
      <Card>
        <CardHeader class="pb-2">
          <div class="flex items-center justify-between">
            <CardTitle class="flex items-center gap-2 text-base">
              <Terminal class="h-4 w-4" />
              سجل الأنشطة
            </CardTitle>
            <Button 
              variant="ghost" 
              size="sm"
              @click="monitoringStore.clearLogs()"
            >
              <Trash2 class="h-4 w-4" />
            </Button>
          </div>
          <div class="flex gap-1 flex-wrap mt-2">
            <Button
              v-for="filter in logFilters"
              :key="filter"
              size="sm"
              :variant="activeLogFilter === filter ? 'default' : 'outline'"
              class="text-xs"
              @click="setLogFilter(filter)"
            >
              {{ filter }}
            </Button>
            <Button
              size="sm"
              :variant="activeLogFilter === null ? 'default' : 'outline'"
              class="text-xs"
              @click="activeLogFilter = null"
            >
              الكل
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea max-height="250px">
            <div v-if="filteredLogs.length === 0" class="text-center py-8 text-muted-foreground">
              <Terminal class="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>لا توجد سجلات</p>
            </div>
            
            <div v-else class="space-y-2">
              <div
                v-for="log in filteredLogs"
                :key="log.id"
                class="p-2 rounded border bg-muted/30 text-sm"
              >
                <div class="flex items-center justify-between mb-1">
                  <Badge :class="getLogTypeColor(log.type)" class="text-xs">
                    {{ log.type }}
                  </Badge>
                  <span class="text-xs text-muted-foreground font-mono">
                    {{ formatDate(log.timestamp) }}
                  </span>
                </div>
                <p class="font-medium">{{ log.action }}</p>
                <p 
                  v-if="log.details" 
                  class="text-xs text-muted-foreground font-mono mt-1"
                >
                  {{ typeof log.details === 'object' ? JSON.stringify(log.details) : log.details }}
                </p>
              </div>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  </div>
</template>

