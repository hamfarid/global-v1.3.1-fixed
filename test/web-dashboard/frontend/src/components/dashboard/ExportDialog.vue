<script setup>
import { ref, computed } from 'vue'
import { 
  Download, 
  FileText, 
  FileSpreadsheet, 
  FileJson,
  FileImage,
  Check,
  Loader2
} from 'lucide-vue-next'
import {
  Dialog,
  Button,
  Label,
  Switch,
  Separator
} from '@/components/ui'
import { useNotificationStore } from '@/stores/notifications'
import exportService from '@/services/exportService'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  report: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['update:open'])

const notificationStore = useNotificationStore()

// State
const exporting = ref(false)
const selectedFormat = ref('pdf')
const includeDetails = ref(true)
const includeCharts = ref(false)

// Export formats
const formats = [
  { 
    id: 'pdf', 
    name: 'PDF', 
    description: 'تقرير PDF قابل للطباعة',
    icon: FileText,
    color: 'text-red-500'
  },
  { 
    id: 'csv', 
    name: 'CSV', 
    description: 'بيانات مفصولة بفواصل',
    icon: FileSpreadsheet,
    color: 'text-green-500'
  },
  { 
    id: 'excel', 
    name: 'Excel', 
    description: 'جدول بيانات Excel',
    icon: FileSpreadsheet,
    color: 'text-emerald-500'
  },
  { 
    id: 'json', 
    name: 'JSON', 
    description: 'بيانات JSON خام',
    icon: FileJson,
    color: 'text-yellow-500'
  }
]

// Methods
async function handleExport() {
  exporting.value = true
  
  try {
    let filename
    
    switch (selectedFormat.value) {
      case 'pdf':
        filename = await exportService.generatePDF(props.report, {
          title: `Security Report - ${props.report.name || 'Test Run'}`,
          includeDetails: includeDetails.value,
          includeCharts: includeCharts.value
        })
        break
        
      case 'csv':
        filename = exportService.generateCSV(formatForExport(props.report), {
          filename: `report-${props.report.id || Date.now()}`
        })
        break
        
      case 'excel':
        filename = exportService.generateExcel(formatForExport(props.report), {
          filename: `report-${props.report.id || Date.now()}`,
          sheetName: 'Security Report'
        })
        break
        
      case 'json':
        filename = exportService.generateJSON(props.report, {
          filename: `report-${props.report.id || Date.now()}`
        })
        break
    }
    
    notificationStore.success(`تم تصدير التقرير بنجاح: ${filename}`)
    emit('update:open', false)
  } catch (error) {
    console.error('Export error:', error)
    notificationStore.error('فشل تصدير التقرير: ' + error.message)
  } finally {
    exporting.value = false
  }
}

function formatForExport(report) {
  // Flatten report data for CSV/Excel export
  const baseData = {
    id: report.id,
    name: report.name,
    url: report.url,
    timestamp: report.timestamp,
    status: report.status,
    score: report.score,
    passed: report.passed,
    failed: report.failed,
    warnings: report.warnings
  }
  
  // If we have test results, return array
  if (report.results && report.results.length > 0) {
    return report.results.map(result => ({
      ...baseData,
      test_name: result.name,
      test_category: result.category,
      test_status: result.status,
      test_duration: result.duration
    }))
  }
  
  return [baseData]
}

function close() {
  emit('update:open', false)
}
</script>

<template>
  <Dialog
    :open="open"
    @update:open="emit('update:open', $event)"
    title="تصدير التقرير"
    description="اختر صيغة التصدير وخيارات التقرير"
  >
    <div class="space-y-6">
      <!-- Format Selection -->
      <div class="space-y-3">
        <Label>صيغة التصدير</Label>
        <div class="grid grid-cols-2 gap-3">
          <button
            v-for="format in formats"
            :key="format.id"
            @click="selectedFormat = format.id"
            :class="[
              'relative flex items-center gap-3 p-4 rounded-lg border-2 transition-all text-right',
              selectedFormat === format.id
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
            ]"
          >
            <component 
              :is="format.icon" 
              :class="['h-6 w-6', format.color]"
            />
            <div>
              <p class="font-medium">{{ format.name }}</p>
              <p class="text-xs text-muted-foreground">{{ format.description }}</p>
            </div>
            <Check 
              v-if="selectedFormat === format.id"
              class="absolute top-2 left-2 h-4 w-4 text-primary"
            />
          </button>
        </div>
      </div>

      <Separator />

      <!-- Options -->
      <div class="space-y-4">
        <Label>خيارات التصدير</Label>
        
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium">تضمين تفاصيل الاختبارات</p>
            <p class="text-xs text-muted-foreground">إضافة نتائج كل اختبار بالتفصيل</p>
          </div>
          <Switch v-model="includeDetails" />
        </div>

        <div 
          v-if="selectedFormat === 'pdf'"
          class="flex items-center justify-between"
        >
          <div>
            <p class="text-sm font-medium">تضمين الرسوم البيانية</p>
            <p class="text-xs text-muted-foreground">إضافة رسوم بيانية للنتائج (قريباً)</p>
          </div>
          <Switch v-model="includeCharts" disabled />
        </div>
      </div>

      <!-- Report Preview -->
      <div class="p-4 rounded-lg bg-muted">
        <p class="text-sm font-medium mb-2">معاينة التقرير</p>
        <div class="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span class="text-muted-foreground">الاسم: </span>
            <span class="font-medium">{{ report.name || 'N/A' }}</span>
          </div>
          <div>
            <span class="text-muted-foreground">النتيجة: </span>
            <span class="font-bold">{{ report.score }}/100</span>
          </div>
          <div>
            <span class="text-muted-foreground">الحالة: </span>
            <span :class="{
              'text-success': report.status === 'passed',
              'text-destructive': report.status === 'failed',
              'text-warning': report.status === 'warning'
            }">{{ report.status }}</span>
          </div>
          <div>
            <span class="text-muted-foreground">التاريخ: </span>
            <span>{{ new Date(report.timestamp).toLocaleDateString('ar-SA') }}</span>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <Button variant="outline" @click="close" :disabled="exporting">
        إلغاء
      </Button>
      <Button @click="handleExport" :disabled="exporting">
        <Loader2 v-if="exporting" class="h-4 w-4 ml-2 animate-spin" />
        <Download v-else class="h-4 w-4 ml-2" />
        {{ exporting ? 'جاري التصدير...' : 'تصدير' }}
      </Button>
    </template>
  </Dialog>
</template>

