<script setup>
import { ref, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import api from '@/services/api'
import {
  GitCompare,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Minus,
  RefreshCw,
  Download,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-vue-next'
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Select,
  Spinner,
  Alert,
  Separator
} from '@/components/ui'
import { ChartWrapper } from '@/components/charts'

const notificationStore = useNotificationStore()

// State
const loading = ref(false)
const reports = ref([])
const selectedReport1 = ref(null)
const selectedReport2 = ref(null)
const comparisonResult = ref(null)

// Mock reports for demo
const mockReports = [
  {
    id: 1,
    name: 'Security Scan - Week 1',
    timestamp: new Date(Date.now() - 86400000 * 7).toISOString(),
    score: 65,
    passed: 45,
    failed: 38,
    warnings: 50
  },
  {
    id: 2,
    name: 'Security Scan - Week 2',
    timestamp: new Date(Date.now() - 86400000 * 3).toISOString(),
    score: 72,
    passed: 52,
    failed: 35,
    warnings: 48
  },
  {
    id: 3,
    name: 'Security Scan - Week 3',
    timestamp: new Date().toISOString(),
    score: 78,
    passed: 60,
    failed: 32,
    warnings: 45
  }
]

// Computed
const reportOptions = computed(() => 
  reports.value.map(r => ({
    value: r.id,
    label: `${r.name || r.targetUrl || r.id} - ${formatDate(r.timestamp)} (${r.score || 0}%)`
  }))
)

const canCompare = computed(() => 
  selectedReport1.value && 
  selectedReport2.value && 
  selectedReport1.value !== selectedReport2.value
)

const changeClass = computed(() => {
  if (!comparisonResult.value) return ''
  const change = comparisonResult.value.changes.score
  if (change > 0) return 'text-success'
  if (change < 0) return 'text-destructive'
  return 'text-muted-foreground'
})

const comparisonChartData = computed(() => {
  if (!comparisonResult.value) return null
  
  return {
    labels: ['ناجح', 'فشل', 'تحذيرات'],
    datasets: [
      {
        label: comparisonResult.value.report1.name,
        data: [
          comparisonResult.value.report1.passed,
          comparisonResult.value.report1.failed,
          comparisonResult.value.report1.warnings
        ],
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 2
      },
      {
        label: comparisonResult.value.report2.name,
        data: [
          comparisonResult.value.report2.passed,
          comparisonResult.value.report2.failed,
          comparisonResult.value.report2.warnings
        ],
        backgroundColor: 'rgba(147, 51, 234, 0.6)',
        borderColor: 'rgb(147, 51, 234)',
        borderWidth: 2
      }
    ]
  }
})

// Methods
async function loadReports() {
  loading.value = true
  try {
    const response = await api.get('/reports')
    reports.value = response.data.reports || mockReports
  } catch (error) {
    console.error('Failed to load reports:', error)
    reports.value = mockReports
  } finally {
    loading.value = false
  }
}

function compareReports() {
  const report1 = reports.value.find(r => r.id === selectedReport1.value)
  const report2 = reports.value.find(r => r.id === selectedReport2.value)

  if (!report1 || !report2) {
    notificationStore.error('الرجاء اختيار تقريرين للمقارنة')
    return
  }

  const scoreChange = report2.score - report1.score
  const percentageChange = report1.score > 0 
    ? ((scoreChange / report1.score) * 100).toFixed(1)
    : 0

  comparisonResult.value = {
    report1: { ...report1 },
    report2: { ...report2 },
    changes: {
      score: scoreChange,
      passed: report2.passed - report1.passed,
      failed: report2.failed - report1.failed,
      warnings: report2.warnings - report1.warnings
    },
    percentageChange: parseFloat(percentageChange),
    improvement: scoreChange > 0,
    recommendations: generateRecommendations(report1, report2)
  }

  notificationStore.success('تم إجراء المقارنة بنجاح')
}

function generateRecommendations(report1, report2) {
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

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleString('ar-SA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function formatChange(value) {
  if (value > 0) return `+${value}`
  return value.toString()
}

function getChangeIcon(value, inverse = false) {
  const effectiveValue = inverse ? -value : value
  if (effectiveValue > 0) return TrendingUp
  if (effectiveValue < 0) return TrendingDown
  return Minus
}

function getChangeColor(value, inverse = false) {
  const effectiveValue = inverse ? -value : value
  if (effectiveValue > 0) return 'text-success'
  if (effectiveValue < 0) return 'text-destructive'
  return 'text-muted-foreground'
}

function reset() {
  selectedReport1.value = null
  selectedReport2.value = null
  comparisonResult.value = null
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
          <GitCompare class="h-6 w-6" />
          مقارنة التقارير
        </h1>
        <p class="text-muted-foreground mt-1">
          مقارنة نتائج الاختبارات بين فترات مختلفة
        </p>
      </div>
      
      <Button variant="outline" @click="loadReports" :disabled="loading">
        <RefreshCw :class="['h-4 w-4 ml-2', loading && 'animate-spin']" />
        تحديث
      </Button>
    </div>

    <!-- Selection Card -->
    <Card>
      <CardHeader>
        <CardTitle>اختر التقارير للمقارنة</CardTitle>
        <CardDescription>
          اختر تقريرين مختلفين لمقارنة النتائج بينهما
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="text-center py-8">
          <Spinner size="lg" class="mx-auto mb-4" />
          <p class="text-muted-foreground">جاري تحميل التقارير...</p>
        </div>

        <div v-else class="space-y-4">
          <!-- Debug info -->
          <div v-if="reports.length === 0" class="p-3 rounded-lg bg-yellow-900/20 border border-yellow-700 text-yellow-200 text-sm">
            ⚠️ لا توجد تقارير محفوظة. قم بتشغيل الاختبارات ثم اضغط "حفظ للمقارنة" في صفحة الاختبارات.
          </div>
          <div v-else class="p-2 rounded bg-green-900/20 border border-green-700 text-green-200 text-sm">
            ✅ {{ reports.length }} تقرير متاح للمقارنة
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div class="space-y-2">
              <label class="text-sm font-medium">التقرير الأول</label>
              <select 
                v-model="selectedReport1"
                class="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="" disabled>اختر التقرير الأول...</option>
                <option v-for="opt in reportOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
            </div>

            <div class="space-y-2">
              <label class="text-sm font-medium">التقرير الثاني</label>
              <select 
                v-model="selectedReport2"
                class="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="" disabled>اختر التقرير الثاني...</option>
                <option v-for="opt in reportOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
            </div>
          </div>

          <div class="flex gap-2">
            <Button 
              @click="compareReports" 
              :disabled="!canCompare"
              class="flex-1"
            >
              <GitCompare class="h-4 w-4 ml-2" />
              مقارنة التقارير
            </Button>
            <Button variant="outline" @click="reset" v-if="comparisonResult">
              إعادة تعيين
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Comparison Results -->
    <div v-if="comparisonResult" class="space-y-6">
      <!-- Summary Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- Report 1 -->
        <Card>
          <CardContent class="p-4">
            <div class="text-center">
              <p class="text-sm text-muted-foreground mb-1">{{ comparisonResult.report1.name }}</p>
              <p class="text-4xl font-bold text-primary">{{ comparisonResult.report1.score }}</p>
              <p class="text-xs text-muted-foreground">/100</p>
            </div>
            <Separator class="my-3" />
            <div class="grid grid-cols-3 gap-2 text-center text-sm">
              <div>
                <p class="text-success font-bold">{{ comparisonResult.report1.passed }}</p>
                <p class="text-xs text-muted-foreground">ناجح</p>
              </div>
              <div>
                <p class="text-destructive font-bold">{{ comparisonResult.report1.failed }}</p>
                <p class="text-xs text-muted-foreground">فشل</p>
              </div>
              <div>
                <p class="text-warning font-bold">{{ comparisonResult.report1.warnings }}</p>
                <p class="text-xs text-muted-foreground">تحذير</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- Change Indicator -->
        <Card class="flex items-center justify-center">
          <CardContent class="p-4 text-center">
            <div 
              :class="[
                'p-4 rounded-full mb-2 mx-auto w-fit',
                comparisonResult.improvement ? 'bg-success/10' : 
                comparisonResult.changes.score < 0 ? 'bg-destructive/10' : 'bg-muted'
              ]"
            >
              <component 
                :is="getChangeIcon(comparisonResult.changes.score)"
                :class="[
                  'h-8 w-8',
                  changeClass
                ]"
              />
            </div>
            <p :class="['text-3xl font-bold', changeClass]">
              {{ formatChange(comparisonResult.changes.score) }}
            </p>
            <p class="text-sm text-muted-foreground">
              {{ comparisonResult.percentageChange }}% تغيير
            </p>
            <Badge 
              :variant="comparisonResult.improvement ? 'success' : 
                        comparisonResult.changes.score < 0 ? 'destructive' : 'secondary'"
              class="mt-2"
            >
              {{ comparisonResult.improvement ? 'تحسن' : 
                 comparisonResult.changes.score < 0 ? 'تراجع' : 'بدون تغيير' }}
            </Badge>
          </CardContent>
        </Card>

        <!-- Report 2 -->
        <Card>
          <CardContent class="p-4">
            <div class="text-center">
              <p class="text-sm text-muted-foreground mb-1">{{ comparisonResult.report2.name }}</p>
              <p class="text-4xl font-bold text-purple-500">{{ comparisonResult.report2.score }}</p>
              <p class="text-xs text-muted-foreground">/100</p>
            </div>
            <Separator class="my-3" />
            <div class="grid grid-cols-3 gap-2 text-center text-sm">
              <div>
                <p class="text-success font-bold">{{ comparisonResult.report2.passed }}</p>
                <p class="text-xs text-muted-foreground">ناجح</p>
              </div>
              <div>
                <p class="text-destructive font-bold">{{ comparisonResult.report2.failed }}</p>
                <p class="text-xs text-muted-foreground">فشل</p>
              </div>
              <div>
                <p class="text-warning font-bold">{{ comparisonResult.report2.warnings }}</p>
                <p class="text-xs text-muted-foreground">تحذير</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- Charts & Details Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Comparison Chart -->
        <ChartWrapper
          type="bar"
          :data="comparisonChartData"
          title="📊 مقارنة النتائج"
          height="300px"
        />

        <!-- Detailed Changes -->
        <Card>
          <CardHeader>
            <CardTitle class="text-base">التغييرات التفصيلية</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <!-- Score Change -->
              <div class="flex items-center justify-between p-3 rounded-lg bg-muted">
                <span class="font-medium">النتيجة الإجمالية</span>
                <div class="flex items-center gap-2">
                  <component 
                    :is="getChangeIcon(comparisonResult.changes.score)" 
                    :class="['h-4 w-4', getChangeColor(comparisonResult.changes.score)]"
                  />
                  <span :class="['font-bold', getChangeColor(comparisonResult.changes.score)]">
                    {{ formatChange(comparisonResult.changes.score) }}
                  </span>
                </div>
              </div>

              <!-- Passed Change -->
              <div class="flex items-center justify-between p-3 rounded-lg bg-muted">
                <span class="font-medium">الاختبارات الناجحة</span>
                <div class="flex items-center gap-2">
                  <component 
                    :is="getChangeIcon(comparisonResult.changes.passed)" 
                    :class="['h-4 w-4', getChangeColor(comparisonResult.changes.passed)]"
                  />
                  <span :class="['font-bold', getChangeColor(comparisonResult.changes.passed)]">
                    {{ formatChange(comparisonResult.changes.passed) }}
                  </span>
                </div>
              </div>

              <!-- Failed Change -->
              <div class="flex items-center justify-between p-3 rounded-lg bg-muted">
                <span class="font-medium">الاختبارات الفاشلة</span>
                <div class="flex items-center gap-2">
                  <component 
                    :is="getChangeIcon(comparisonResult.changes.failed, true)" 
                    :class="['h-4 w-4', getChangeColor(comparisonResult.changes.failed, true)]"
                  />
                  <span :class="['font-bold', getChangeColor(comparisonResult.changes.failed, true)]">
                    {{ formatChange(comparisonResult.changes.failed) }}
                  </span>
                </div>
              </div>

              <!-- Warnings Change -->
              <div class="flex items-center justify-between p-3 rounded-lg bg-muted">
                <span class="font-medium">التحذيرات</span>
                <div class="flex items-center gap-2">
                  <component 
                    :is="getChangeIcon(comparisonResult.changes.warnings, true)" 
                    :class="['h-4 w-4', getChangeColor(comparisonResult.changes.warnings, true)]"
                  />
                  <span :class="['font-bold', getChangeColor(comparisonResult.changes.warnings, true)]">
                    {{ formatChange(comparisonResult.changes.warnings) }}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- Recommendations -->
      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            💡 التوصيات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul class="space-y-2">
            <li 
              v-for="(rec, index) in comparisonResult.recommendations" 
              :key="index"
              class="flex items-start gap-2 p-3 rounded-lg bg-muted/50"
            >
              {{ rec }}
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>

    <!-- Empty State -->
    <Card v-if="!loading && !comparisonResult" class="text-center py-12">
      <CardContent>
        <GitCompare class="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
        <p class="text-lg font-medium mb-2">لم يتم إجراء أي مقارنة بعد</p>
        <p class="text-muted-foreground">اختر تقريرين من القائمة أعلاه لبدء المقارنة</p>
      </CardContent>
    </Card>
  </div>
</template>

