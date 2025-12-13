<script setup>
import { ref, computed, onMounted } from 'vue'
import { useTestStore } from '@/stores/tests'
import { useNotificationStore } from '@/stores/notifications'
import api from '@/services/api'
import {
  FileText,
  Download,
  Trash2,
  Eye,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
  Filter,
  RefreshCw,
  FileJson,
  FileSpreadsheet,
  FileImage
} from 'lucide-vue-next'
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Input,
  Badge,
  Select,
  Spinner,
  Alert,
  Dialog
} from '@/components/ui'
import { ExportDialog } from '@/components/dashboard'

const testStore = useTestStore()
const notificationStore = useNotificationStore()

// State
const reports = ref([])
const loading = ref(false)
const searchQuery = ref('')
const filterStatus = ref('all')
const selectedReport = ref(null)
const showDetailDialog = ref(false)
const showExportDialog = ref(false)
const reportToExport = ref(null)

// Filter options
const statusOptions = [
  { value: 'all', label: 'الكل' },
  { value: 'passed', label: 'ناجح' },
  { value: 'failed', label: 'فاشل' },
  { value: 'warning', label: 'تحذير' }
]

// Computed
const filteredReports = computed(() => {
  return reports.value.filter(report => {
    const matchesSearch = !searchQuery.value || 
      report.name?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      report.url?.toLowerCase().includes(searchQuery.value.toLowerCase())
    
    const matchesStatus = filterStatus.value === 'all' || 
      report.status === filterStatus.value
    
    return matchesSearch && matchesStatus
  })
})

const totalReports = computed(() => reports.value.length)
const passedReports = computed(() => reports.value.filter(r => r.status === 'passed').length)
const failedReports = computed(() => reports.value.filter(r => r.status === 'failed').length)

// Methods
async function loadReports() {
  loading.value = true
  try {
    const response = await api.get('/reports')
    reports.value = response.data.reports || []
  } catch (err) {
    console.error('Failed to load reports:', err)
    notificationStore.error('فشل تحميل التقارير')
    // Mock data
    reports.value = [
      {
        id: 1,
        name: 'Security Scan - google.com',
        url: 'https://google.com',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        status: 'passed',
        score: 85,
        passed: 52,
        failed: 8,
        warnings: 7
      },
      {
        id: 2,
        name: 'Performance Test - example.com',
        url: 'https://example.com',
        timestamp: new Date(Date.now() - 172800000).toISOString(),
        status: 'warning',
        score: 72,
        passed: 45,
        failed: 12,
        warnings: 10
      },
      {
        id: 3,
        name: 'Full Scan - test-site.local',
        url: 'http://localhost:5502',
        timestamp: new Date().toISOString(),
        status: 'failed',
        score: 45,
        passed: 30,
        failed: 25,
        warnings: 12
      }
    ]
  } finally {
    loading.value = false
  }
}

function viewReport(report) {
  selectedReport.value = report
  showDetailDialog.value = true
}

async function deleteReport(id) {
  if (!confirm('هل أنت متأكد من حذف هذا التقرير؟')) return
  
  try {
    await api.delete(`/reports/${id}`)
    reports.value = reports.value.filter(r => r.id !== id)
    notificationStore.success('تم حذف التقرير')
  } catch (err) {
    notificationStore.error('فشل حذف التقرير')
  }
}

function openExportDialog(report) {
  reportToExport.value = report
  showExportDialog.value = true
}

function exportReport(report, format) {
  // Legacy function for quick export buttons
  import('@/services/exportService').then(({ default: exportService }) => {
    try {
      let filename
      switch (format) {
        case 'json':
          filename = exportService.generateJSON(report, { filename: `report-${report.id}` })
          break
        case 'csv':
          filename = exportService.generateCSV([report], { filename: `report-${report.id}` })
          break
        default:
          return
      }
      notificationStore.success(`تم تصدير التقرير: ${filename}`)
    } catch (error) {
      notificationStore.error('فشل التصدير: ' + error.message)
    }
  })
}

function convertToCSV(report) {
  const headers = ['Field', 'Value']
  const rows = [
    ['ID', report.id],
    ['Name', report.name],
    ['URL', report.url],
    ['Timestamp', report.timestamp],
    ['Status', report.status],
    ['Score', report.score],
    ['Passed', report.passed],
    ['Failed', report.failed],
    ['Warnings', report.warnings]
  ]
  
  return [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n')
}

function getStatusColor(status) {
  switch (status) {
    case 'passed': return 'success'
    case 'failed': return 'destructive'
    case 'warning': return 'warning'
    default: return 'secondary'
  }
}

function getStatusIcon(status) {
  switch (status) {
    case 'passed': return CheckCircle2
    case 'failed': return XCircle
    case 'warning': return AlertCircle
    default: return Clock
  }
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString('ar-SA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  loadReports()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold flex items-center gap-2">
          <FileText class="h-6 w-6" />
          التقارير
        </h1>
        <p class="text-muted-foreground mt-1">
          عرض وإدارة تقارير الاختبارات
        </p>
      </div>
      
      <Button @click="loadReports" :disabled="loading">
        <RefreshCw :class="['h-4 w-4 ml-2', loading && 'animate-spin']" />
        تحديث
      </Button>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card>
        <CardContent class="p-4 flex items-center justify-between">
          <div>
            <p class="text-sm text-muted-foreground">إجمالي التقارير</p>
            <p class="text-2xl font-bold">{{ totalReports }}</p>
          </div>
          <FileText class="h-8 w-8 text-muted-foreground" />
        </CardContent>
      </Card>
      
      <Card>
        <CardContent class="p-4 flex items-center justify-between">
          <div>
            <p class="text-sm text-muted-foreground">ناجح</p>
            <p class="text-2xl font-bold text-success">{{ passedReports }}</p>
          </div>
          <CheckCircle2 class="h-8 w-8 text-success" />
        </CardContent>
      </Card>
      
      <Card>
        <CardContent class="p-4 flex items-center justify-between">
          <div>
            <p class="text-sm text-muted-foreground">فاشل</p>
            <p class="text-2xl font-bold text-destructive">{{ failedReports }}</p>
          </div>
          <XCircle class="h-8 w-8 text-destructive" />
        </CardContent>
      </Card>
    </div>

    <!-- Filters -->
    <Card>
      <CardContent class="p-4">
        <div class="flex flex-wrap gap-4">
          <div class="flex-1 min-w-[200px]">
            <div class="relative">
              <Search class="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchQuery"
                placeholder="البحث في التقارير..."
                class="pr-10"
              />
            </div>
          </div>
          
          <div class="w-[200px]">
            <Select
              v-model="filterStatus"
              :options="statusOptions"
              placeholder="فلترة حسب الحالة"
            />
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Reports List -->
    <Card>
      <CardHeader>
        <CardTitle>قائمة التقارير</CardTitle>
        <CardDescription>
          {{ filteredReports.length }} تقرير
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="text-center py-12">
          <Spinner size="lg" class="mx-auto mb-4" />
          <p class="text-muted-foreground">جاري تحميل التقارير...</p>
        </div>

        <div v-else-if="filteredReports.length === 0" class="text-center py-12">
          <FileText class="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
          <p class="text-muted-foreground">لا توجد تقارير</p>
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="report in filteredReports"
            :key="report.id"
            class="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
          >
            <div class="flex items-center gap-4">
              <div 
                :class="[
                  'p-2 rounded-full',
                  report.status === 'passed' ? 'bg-success/10' :
                  report.status === 'failed' ? 'bg-destructive/10' :
                  'bg-warning/10'
                ]"
              >
                <component 
                  :is="getStatusIcon(report.status)" 
                  :class="[
                    'h-5 w-5',
                    report.status === 'passed' ? 'text-success' :
                    report.status === 'failed' ? 'text-destructive' :
                    'text-warning'
                  ]"
                />
              </div>
              
              <div>
                <p class="font-medium">{{ report.name || report.targetUrl || report.id || 'تقرير بدون اسم' }}</p>
                <p class="text-sm text-muted-foreground">{{ report.targetUrl || report.url || '-' }}</p>
                <div class="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                  <Calendar class="h-3 w-3" />
                  {{ formatDate(report.timestamp) }}
                </div>
              </div>
            </div>

            <div class="flex items-center gap-3">
              <div class="text-left hidden sm:block">
                <p class="font-bold text-lg">{{ report.score || report.successRate || 0 }}/100</p>
                <p class="text-xs text-muted-foreground">
                  {{ report.passed || 0 }} ناجح • {{ report.failed || 0 }} فاشل
                </p>
              </div>
              
              <Badge :variant="getStatusColor(report.status)">
                {{ report.status === 'passed' ? 'ناجح' : 
                   report.status === 'failed' ? 'فاشل' : 'تحذير' }}
              </Badge>
              
              <div class="flex items-center gap-1">
                <Button size="sm" variant="ghost" @click="viewReport(report)" title="عرض التفاصيل">
                  <Eye class="h-4 w-4" />
                </Button>
                <Button size="sm" variant="ghost" @click="openExportDialog(report)" title="تصدير التقرير">
                  <Download class="h-4 w-4" />
                </Button>
                <Button size="sm" variant="ghost" class="text-destructive" @click="deleteReport(report.id)" title="حذف">
                  <Trash2 class="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Report Detail Dialog -->
    <Dialog
      v-model:open="showDetailDialog"
      :title="selectedReport?.name"
      :description="selectedReport?.url"
    >
      <div v-if="selectedReport" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div class="p-3 rounded-lg bg-muted">
            <p class="text-sm text-muted-foreground">النتيجة</p>
            <p class="text-2xl font-bold">{{ selectedReport.score }}/100</p>
          </div>
          <div class="p-3 rounded-lg bg-muted">
            <p class="text-sm text-muted-foreground">الحالة</p>
            <Badge :variant="getStatusColor(selectedReport.status)" class="mt-1">
              {{ selectedReport.status }}
            </Badge>
          </div>
        </div>
        
        <div class="grid grid-cols-3 gap-4">
          <div class="text-center p-3 rounded-lg bg-success/10">
            <p class="text-2xl font-bold text-success">{{ selectedReport.passed }}</p>
            <p class="text-sm text-muted-foreground">ناجح</p>
          </div>
          <div class="text-center p-3 rounded-lg bg-destructive/10">
            <p class="text-2xl font-bold text-destructive">{{ selectedReport.failed }}</p>
            <p class="text-sm text-muted-foreground">فاشل</p>
          </div>
          <div class="text-center p-3 rounded-lg bg-warning/10">
            <p class="text-2xl font-bold text-warning">{{ selectedReport.warnings }}</p>
            <p class="text-sm text-muted-foreground">تحذيرات</p>
          </div>
        </div>
        
        <p class="text-sm text-muted-foreground">
          تم إنشاؤه: {{ formatDate(selectedReport.timestamp) }}
        </p>
      </div>
      
      <template #footer>
        <Button variant="outline" @click="showDetailDialog = false">
          إغلاق
        </Button>
        <Button @click="openExportDialog(selectedReport); showDetailDialog = false">
          <Download class="h-4 w-4 ml-2" />
          تصدير
        </Button>
      </template>
    </Dialog>

    <!-- Export Dialog -->
    <ExportDialog
      v-model:open="showExportDialog"
      :report="reportToExport"
    />
  </div>
</template>

