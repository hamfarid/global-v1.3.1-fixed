<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useTestStore } from '@/stores/tests'
import { useNotificationStore } from '@/stores/notifications'
import {
  Search,
  Filter,
  Play,
  PlayCircle,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  RefreshCw,
  ChevronDown,
  Shield,
  Zap,
  Eye,
  Globe,
  Terminal,
  Box,
  FileDown,
  Save,
  Brain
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
  Spinner,
  Progress,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent
} from '@/components/ui'
import { TestCard } from '@/components/dashboard'
import { ChartWrapper } from '@/components/charts'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

// Stores
const testStore = useTestStore()
const notificationStore = useNotificationStore()

// State
const searchQuery = ref('')
const activeCategory = ref('all')
const sortBy = ref('name')
const selectedTests = ref([])
const targetUrl = ref('')
const terminalRef = ref(null)

// Categories with icons
const categories = [
  { id: 'all', label: 'الكل', icon: Box, count: computed(() => testStore.allTests?.length || 0) },
  { id: 'security', label: 'الأمان', icon: Shield, count: computed(() => testStore.getTestsByCategory('security')?.length || 0) },
  { id: 'performance', label: 'الأداء', icon: Zap, count: computed(() => testStore.getTestsByCategory('performance')?.length || 0) },
  { id: 'recon', label: 'الاستطلاع', icon: Eye, count: computed(() => testStore.getTestsByCategory('recon')?.length || 0) },
  { id: 'network', label: 'الشبكة', icon: Globe, count: computed(() => testStore.getTestsByCategory('network')?.length || 0) },
  { id: 'e2e', label: 'E2E', icon: Terminal, count: computed(() => testStore.getTestsByCategory('e2e')?.length || 0) }
]

// Computed
const filteredTests = computed(() => {
  let tests = activeCategory.value === 'all' 
    ? (testStore.allTests || [])
    : (testStore.getTestsByCategory(activeCategory.value) || [])
  
  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    tests = tests.filter(test => 
      test.name?.toLowerCase().includes(query) ||
      test.description?.toLowerCase().includes(query) ||
      test.category?.toLowerCase().includes(query)
    )
  }
  
  // Sort
  return [...tests].sort((a, b) => {
    if (sortBy.value === 'name') return a.name?.localeCompare(b.name) || 0
    if (sortBy.value === 'status') return (a.status || '').localeCompare(b.status || '')
    if (sortBy.value === 'duration') return (a.duration || 0) - (b.duration || 0)
    return 0
  })
})

const stats = computed(() => {
  const tests = testStore.allTests || []
  
  if (tests.length === 0) {
    return {
      total: 0,
      passed: 0,
      failed: 0,
      pending: 0,
      running: 0
    }
  }
  
  const statsResult = {
    total: tests.length,
    passed: tests.filter(t => t.status === 'passed').length,
    failed: tests.filter(t => t.status === 'failed' || t.status === 'error').length,
    pending: tests.filter(t => !t.status || t.status === 'pending' || t.status === '').length,
    running: tests.filter(t => t.status === 'running').length
  }
  
  // Debug log (remove in production)
  if (import.meta.env.DEV) {
    console.log('Stats computed:', statsResult, 'Tests:', tests.slice(0, 3).map(t => ({ id: t.id, status: t.status })))
  }
  
  return statsResult
})

const allSelected = computed(() => 
  selectedTests.value.length === filteredTests.value.length && filteredTests.value.length > 0
)

// Chart data for test results
const resultsChartData = computed(() => {
  const tests = testStore.allTests || []
  const passed = tests.filter(t => t.status === 'passed').length
  const failed = tests.filter(t => t.status === 'failed' || t.status === 'error').length
  const warnings = tests.filter(t => t.status === 'warning').length
  const skipped = tests.filter(t => t.status === 'skipped').length
  
  return {
    labels: ['نجح', 'فشل', 'تحذيرات', 'تم التخطي'],
    datasets: [{
      data: [passed, failed, warnings, skipped],
      backgroundColor: [
        'rgba(34, 197, 94, 0.8)',  // Green for passed
        'rgba(239, 68, 68, 0.8)',   // Red for failed
        'rgba(251, 191, 36, 0.8)',  // Yellow for warnings
        'rgba(156, 163, 175, 0.8)'  // Gray for skipped
      ],
      borderColor: [
        'rgb(34, 197, 94)',
        'rgb(239, 68, 68)',
        'rgb(251, 191, 36)',
        'rgb(156, 163, 175)'
      ],
      borderWidth: 2
    }]
  }
})

// Category breakdown chart
const categoryChartData = computed(() => {
  const tests = testStore.allTests || []
  const categories = {}
  
  tests.forEach(test => {
    const cat = test.category || 'other'
    if (!categories[cat]) {
      categories[cat] = { passed: 0, failed: 0, total: 0 }
    }
    categories[cat].total++
    if (test.status === 'passed') {
      categories[cat].passed++
    } else if (test.status === 'failed' || test.status === 'error') {
      categories[cat].failed++
    }
  })
  
  const labels = Object.keys(categories)
  const passedData = labels.map(cat => categories[cat].passed)
  const failedData = labels.map(cat => categories[cat].failed)
  
  return {
    labels,
    datasets: [
      {
        label: 'نجح',
        data: passedData,
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
        borderColor: 'rgb(34, 197, 94)',
        borderWidth: 2
      },
      {
        label: 'فشل',
        data: failedData,
        backgroundColor: 'rgba(239, 68, 68, 0.8)',
        borderColor: 'rgb(239, 68, 68)',
        borderWidth: 2
      }
    ]
  }
})

// Intelligent analysis - Enhanced to distinguish real failures from tool errors
const analysis = computed(() => {
  const tests = testStore.allTests || []
  const total = tests.length
  const passed = tests.filter(t => t.status === 'passed').length
  const failed = tests.filter(t => t.status === 'failed' || t.status === 'error').length
  
  // Detect tool errors vs real failures
  const toolErrors = tests.filter(t => {
    if (t.status !== 'failed' && t.status !== 'error') return false
    
    // Check for skipped flag
    if (t.skipped === true) return true
    
    // Check result/error for network/tool errors
    const result = t.result || t.output || ''
    const errorMsg = (t.error || '').toLowerCase()
    const resultStr = JSON.stringify(result).toLowerCase()
    
    return (
      errorMsg.includes('خطأ في الشبكة') ||
      errorMsg.includes('network error') ||
      errorMsg.includes('timeout') ||
      errorMsg.includes('connection') ||
      errorMsg.includes('econnrefused') ||
      errorMsg.includes('enotfound') ||
      errorMsg.includes('skipped') ||
      resultStr.includes('خطأ في الشبكة') ||
      resultStr.includes('network error') ||
      resultStr.includes('timeout') ||
      resultStr.includes('skipped') ||
      (t.result && t.result.skipped === true) ||
      (t.result && t.result.error && (
        t.result.error.includes('خطأ في الشبكة') ||
        t.result.error.includes('network error') ||
        t.result.error.includes('timeout')
      ))
    )
  }).length
  
  const realFailures = failed - toolErrors
  
  const score = total > 0 ? Math.round((passed / total) * 100) : 0
  
  let conclusion = ''
  let recommendations = []
  
  if (toolErrors > failed * 0.5) {
    conclusion = '⚠️ معظم الفشل بسبب مشاكل في الاتصال أو أدوات الفحص'
    recommendations.push('بعض الاختبارات تحتاج إلى خادم محلي أو أدوات إضافية')
    recommendations.push('اختبارات k6 و Playwright تحتاج إلى إعداد صحيح')
    recommendations.push(`عدد أخطاء الأدوات: ${toolErrors} من ${failed} فشل`)
  } else if (score < 50) {
    conclusion = '🔴 الموقع يحتاج إلى تحسينات أمنية كبيرة'
    recommendations.push('إضافة Security Headers (CSP, HSTS, X-Frame-Options)')
    recommendations.push('تحسين SSL/TLS configuration')
    recommendations.push('إصلاح مشاكل XSS و CSRF')
  } else if (score < 70) {
    conclusion = '🟡 الموقع يحتاج إلى تحسينات أمنية متوسطة'
    recommendations.push('إضافة Security Headers المفقودة')
    recommendations.push('تحسين الأداء (Response time عالي)')
  } else {
    conclusion = '✅ الموقع في حالة أمنية جيدة نسبياً'
    recommendations.push('الاستمرار في المراقبة الدورية')
  }
  
  return {
    score,
    passed,
    failed,
    toolErrors, // Renamed from networkErrors for clarity
    networkErrors: toolErrors, // Keep for backward compatibility
    realFailures,
    conclusion,
    recommendations
  }
})

// Methods
function toggleTestSelection(testId) {
  const index = selectedTests.value.indexOf(testId)
  if (index === -1) {
    selectedTests.value.push(testId)
  } else {
    selectedTests.value.splice(index, 1)
  }
}

function toggleSelectAll() {
  if (allSelected.value) {
    selectedTests.value = []
  } else {
    selectedTests.value = filteredTests.value.map(t => t.id)
  }
}

async function runSelectedTests() {
  if (!targetUrl.value) {
    notificationStore.warning('الرجاء إدخال عنوان URL المستهدف أولاً')
    return
  }
  if (selectedTests.value.length === 0) {
    notificationStore.warning('الرجاء اختيار اختبار واحد على الأقل')
    return
  }
  
  notificationStore.info(`جاري تشغيل ${selectedTests.value.length} اختبار...`)
  
  try {
    for (const testId of selectedTests.value) {
      await testStore.runTest(testId, targetUrl.value)
    }
    notificationStore.success(`تم الانتهاء من تشغيل ${selectedTests.value.length} اختبار`)
    selectedTests.value = []
  } catch (error) {
    notificationStore.error('فشل تشغيل الاختبارات: ' + error.message)
  }
}

async function runAllTests() {
  if (!targetUrl.value) {
    notificationStore.warning('الرجاء إدخال عنوان URL المستهدف أولاً')
    return
  }
  
  notificationStore.info('جاري تشغيل جميع الاختبارات...')
  try {
    await testStore.runAllTests(targetUrl.value)
    notificationStore.success('تم تشغيل جميع الاختبارات')
  } catch (error) {
    notificationStore.error('فشل تشغيل الاختبارات: ' + error.message)
  }
}

async function runSingleTest(testId) {
  if (!targetUrl.value) {
    notificationStore.warning('الرجاء إدخال عنوان URL المستهدف أولاً')
    return
  }
  
  try {
    await testStore.runTest(testId, targetUrl.value)
    notificationStore.success('تم تشغيل الاختبار بنجاح')
  } catch (error) {
    notificationStore.error('فشل الاختبار: ' + error.message)
  }
}

// Helper function to detect if failure is due to tool error
function isToolError(test) {
  if (test.status !== 'failed' && test.status !== 'error') return false
  
  if (test.skipped === true) return true
  
  const result = test.result || test.output || ''
  const errorMsg = (test.error || '').toLowerCase()
  const resultStr = JSON.stringify(result).toLowerCase()
  
  return (
    errorMsg.includes('خطأ في الشبكة') ||
    errorMsg.includes('network error') ||
    errorMsg.includes('timeout') ||
    errorMsg.includes('connection') ||
    errorMsg.includes('econnrefused') ||
    errorMsg.includes('enotfound') ||
    errorMsg.includes('skipped') ||
    resultStr.includes('خطأ في الشبكة') ||
    resultStr.includes('network error') ||
    resultStr.includes('timeout') ||
    resultStr.includes('skipped') ||
    (test.result && test.result.skipped === true) ||
    (test.result && test.result.error && (
      test.result.error.includes('خطأ في الشبكة') ||
      test.result.error.includes('network error') ||
      test.result.error.includes('timeout')
    ))
  )
}

// Export test results to PDF
function exportToPDF() {
  const doc = new jsPDF('p', 'mm', 'a4')
  
  // Title
  doc.setFontSize(20)
  doc.text('Security Testing Report', 105, 20, { align: 'center' })
  
  // Target URL
  doc.setFontSize(12)
  doc.text(`Target: ${targetUrl.value || 'N/A'}`, 20, 35)
  // Format date properly for PDF
  const now = new Date()
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
  doc.text(`Date: ${dateStr}`, 20, 42)
  
  // Summary Section
  doc.setFontSize(14)
  doc.text('Summary', 20, 55)
  
  doc.setFontSize(11)
  let yPos = 65
  doc.text(`Total Tests: ${stats.value.total}`, 25, yPos)
  yPos += 7
  doc.text(`Passed: ${stats.value.passed}`, 25, yPos)
  yPos += 7
  
  // Calculate real failures vs tool errors
  const tests = testStore.allTests || []
  const toolErrors = tests.filter(t => isToolError(t)).length
  const realFailures = stats.value.failed - toolErrors
  
  doc.text(`Failed (Total): ${stats.value.failed}`, 25, yPos)
  yPos += 7
  doc.setDrawColor(239, 68, 68)
  doc.setFont(undefined, 'bold')
  doc.text(`  - Real Failures: ${realFailures}`, 30, yPos)
  yPos += 7
  doc.setFont(undefined, 'normal')
  doc.setDrawColor(234, 179, 8)
  doc.text(`  - Tool Errors: ${toolErrors}`, 30, yPos)
  yPos += 7
  doc.setDrawColor(0, 0, 0)
  doc.text(`Pending: ${stats.value.pending}`, 25, yPos)
  
  // Helper function to clean Arabic text for PDF
  function cleanTextForPDF(text) {
    if (!text) return 'N/A'
    const str = String(text)
    // Try to extract English name if available
    const englishMatch = str.match(/[A-Za-z][A-Za-z\s:()]+/g)
    if (englishMatch && englishMatch.length > 0) {
      return englishMatch.join(' ').trim()
    }
    // If no English found, remove Arabic and keep only ASCII
    return str.replace(/[^\x00-\x7F]/g, ' ').replace(/\s+/g, ' ').trim() || 'N/A'
  }
  
  // Test Results Table with Failure Type
  const tableData = tests.map(test => {
    const status = test.status || 'pending'
    let failureType = '-'
    
    if (status === 'failed' || status === 'error') {
      failureType = isToolError(test) ? 'Tool Error' : 'Real Failure'
    } else if (status === 'passed') {
      failureType = 'Passed'
    } else if (status === 'warning') {
      failureType = 'Warning'
    }
    
    // Clean test name for PDF
    const testName = cleanTextForPDF(test.name || test.id || 'Unknown')
    
    return [
      testName,
      test.category || 'N/A',
      status,
      failureType,
      test.duration ? `${test.duration}ms` : 'N/A'
    ]
  })
  
  autoTable(doc, {
    startY: yPos + 10,
    head: [['Test Name', 'Category', 'Status', 'Failure Type', 'Duration']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
    styles: { fontSize: 8 },
    columnStyles: {
      0: { cellWidth: 60 },
      1: { cellWidth: 30 },
      2: { cellWidth: 25 },
      3: { cellWidth: 35 },
      4: { cellWidth: 25 }
    },
    didParseCell: function (data) {
      // Color code failure types
      if (data.column.index === 3) { // Failure Type column
        if (data.cell.text[0] === 'Real Failure') {
          data.cell.styles.fillColor = [239, 68, 68]
          data.cell.styles.textColor = [255, 255, 255]
        } else if (data.cell.text[0] === 'Tool Error') {
          data.cell.styles.fillColor = [234, 179, 8]
          data.cell.styles.textColor = [0, 0, 0]
        } else if (data.cell.text[0] === 'Passed') {
          data.cell.styles.fillColor = [34, 197, 94]
          data.cell.styles.textColor = [255, 255, 255]
        }
      }
      // Color code status
      if (data.column.index === 2) { // Status column
        if (data.cell.text[0] === 'passed') {
          data.cell.styles.fillColor = [34, 197, 94]
          data.cell.styles.textColor = [255, 255, 255]
        } else if (data.cell.text[0] === 'failed' || data.cell.text[0] === 'error') {
          data.cell.styles.fillColor = [239, 68, 68]
          data.cell.styles.textColor = [255, 255, 255]
        } else if (data.cell.text[0] === 'warning') {
          data.cell.styles.fillColor = [234, 179, 8]
          data.cell.styles.textColor = [0, 0, 0]
        }
      }
    }
  })
  
  // Analysis Summary
  const analysisY = (doc.lastAutoTable?.finalY || 150) + 15
  doc.setFontSize(14)
  doc.text('Analysis Summary', 20, analysisY)
  
  doc.setFontSize(10)
  let analysisYPos = analysisY + 10
  doc.text(`Real Failures: ${realFailures} (Security issues in the target)`, 25, analysisYPos)
  analysisYPos += 6
  doc.text(`Tool Errors: ${toolErrors} (Network/connection issues)`, 25, analysisYPos)
  analysisYPos += 6
  doc.text(`Success Rate: ${stats.value.total > 0 ? Math.round((stats.value.passed / stats.value.total) * 100) : 0}%`, 25, analysisYPos)
  
  // Test Logs (if space available)
  if (testStore.testLogs.length > 0 && analysisYPos < 250) {
    const logsY = analysisYPos + 15
    doc.setFontSize(14)
    doc.text('Recent Test Logs', 20, logsY)
    
    const logsData = testStore.testLogs.slice(-15).map(log => {
      // Format timestamp properly
      const logDate = new Date(log.timestamp)
      const timeStr = `${String(logDate.getHours()).padStart(2, '0')}:${String(logDate.getMinutes()).padStart(2, '0')}:${String(logDate.getSeconds()).padStart(2, '0')}`
      
      // Clean message for PDF (remove Arabic characters that cause encoding issues)
      const message = cleanTextForPDF(log.message || '').substring(0, 50)
      
      return [timeStr, log.type || 'info', message]
    })
    
    autoTable(doc, {
      startY: logsY + 5,
      head: [['Time', 'Type', 'Message']],
      body: logsData,
      theme: 'striped',
      styles: { fontSize: 7 },
      columnStyles: {
        0: { cellWidth: 25 },
        1: { cellWidth: 20 },
        2: { cellWidth: 140 }
      }
    })
  }
  
  // Save
  const filename = `security-report-${new Date().toISOString().slice(0, 10)}.pdf`
  doc.save(filename)
  notificationStore.success('تم تصدير التقرير بنجاح!')
}

// Save results for comparison
async function saveForComparison() {
  if (!targetUrl.value) {
    notificationStore.warning('الرجاء إدخال عنوان URL المستهدف أولاً')
    return
  }
  
  try {
    await testStore.saveResultsForComparison(targetUrl.value)
    notificationStore.success('تم حفظ النتائج للمقارنة!')
  } catch (error) {
    notificationStore.error('فشل حفظ النتائج: ' + error.message)
  }
}

function getStatusIcon(status) {
  switch (status) {
    case 'passed': return CheckCircle2
    case 'failed': return XCircle
    case 'running': return Spinner
    case 'warning': return AlertTriangle
    default: return Clock
  }
}

function getStatusColor(status) {
  switch (status) {
    case 'passed': return 'text-success'
    case 'failed': return 'text-destructive'
    case 'running': return 'text-primary'
    case 'warning': return 'text-warning'
    default: return 'text-muted-foreground'
  }
}

function getCategoryIcon(category) {
  const cat = categories.find(c => c.id === category)
  return cat?.icon || Box
}

// Auto-scroll terminal when new logs are added
watch(() => testStore.testLogs.length, () => {
  nextTick(() => {
    if (terminalRef.value) {
      terminalRef.value.scrollTop = terminalRef.value.scrollHeight
    }
  })
})

// Lifecycle
onMounted(() => {
  testStore.loadTests()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold">الاختبارات</h1>
        <p class="text-muted-foreground mt-1">
          إدارة وتشغيل جميع الاختبارات الأمنية ({{ stats.total }} اختبار)
        </p>
      </div>
      
      <div class="flex items-center gap-2">
        <Button 
          variant="outline" 
          @click="testStore.loadTests()" 
          :disabled="testStore.isLoading"
        >
          <RefreshCw :class="['h-4 w-4 ml-2', testStore.isLoading && 'animate-spin']" />
          تحديث
        </Button>
      </div>
    </div>

    <!-- Target URL Input -->
    <Card>
      <CardContent class="p-4">
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div class="flex-1">
            <Input 
              v-model="targetUrl"
              type="url"
              placeholder="أدخل عنوان URL المستهدف (مثال: https://example.com)"
              class="w-full text-left"
              dir="ltr"
            />
          </div>
          <div class="flex items-center gap-2">
            <Button 
              @click="runSelectedTests" 
              :disabled="selectedTests.length === 0 || testStore.isRunning || !targetUrl"
            >
              <PlayCircle class="h-4 w-4 ml-2" />
              تشغيل المحدد ({{ selectedTests.length }})
            </Button>
            <Button 
              variant="destructive"
              @click="runAllTests" 
              :disabled="testStore.isRunning || !targetUrl"
            >
              <Play class="h-4 w-4 ml-2" />
              تشغيل الكل
            </Button>
          </div>
        </div>
        <p v-if="!targetUrl" class="text-sm text-warning mt-2">
          ⚠️ الرجاء إدخال عنوان URL المستهدف قبل تشغيل الاختبارات
        </p>
      </CardContent>
    </Card>

    <!-- Stats Cards -->
    <div class="grid grid-cols-2 sm:grid-cols-5 gap-4">
      <Card>
        <CardContent class="p-4 text-center">
          <p class="text-2xl font-bold">{{ stats.total }}</p>
          <p class="text-xs text-muted-foreground">إجمالي</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="p-4 text-center">
          <p class="text-2xl font-bold" :class="stats.passed > 0 ? 'text-green-600 dark:text-green-400' : ''">{{ stats.passed }}</p>
          <p class="text-xs text-muted-foreground">ناجح</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="p-4 text-center">
          <p class="text-2xl font-bold" :class="stats.failed > 0 ? 'text-red-600 dark:text-red-400' : ''">{{ stats.failed }}</p>
          <p class="text-xs text-muted-foreground">فشل</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="p-4 text-center">
          <p class="text-2xl font-bold" :class="stats.pending > 0 ? 'text-yellow-600 dark:text-yellow-400' : ''">{{ stats.pending }}</p>
          <p class="text-xs text-muted-foreground">في الانتظار</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="p-4 text-center">
          <p class="text-2xl font-bold text-blue-600 dark:text-blue-400" :class="stats.running > 0 ? 'animate-pulse' : ''">{{ stats.running }}</p>
          <p class="text-xs text-muted-foreground">قيد التشغيل</p>
        </CardContent>
      </Card>
    </div>

    <!-- Running Progress -->
    <Card v-if="testStore.isRunning">
      <CardContent class="p-4">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-medium">جاري تشغيل الاختبارات...</span>
          <span class="text-sm text-muted-foreground">
            {{ testStore.runningProgress }}%
          </span>
        </div>
        <Progress :value="testStore.runningProgress" />
      </CardContent>
    </Card>

    <!-- Terminal Output -->
    <Card v-if="testStore.testLogs.length > 0" class="bg-gray-900 border-gray-700">
      <CardHeader class="pb-2 border-b border-gray-700">
        <div class="flex items-center justify-between">
          <CardTitle class="text-base text-gray-100 flex items-center gap-2">
            <Terminal class="h-4 w-4" />
            سجل الاختبارات
          </CardTitle>
          <div class="flex items-center gap-2">
            <Button 
              v-if="testStore.testsCompleted"
              variant="outline" 
              size="sm"
              class="text-green-400 border-green-600 hover:bg-green-900/30"
              @click="exportToPDF()"
            >
              <FileDown class="h-4 w-4 ml-1" />
              تصدير PDF
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              class="text-gray-400 hover:text-gray-100"
              @click="testStore.clearLogs()"
            >
              مسح
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent class="p-0">
        <div 
          ref="terminalRef"
          class="font-mono text-sm max-h-64 overflow-y-auto p-4 space-y-1"
          dir="ltr"
        >
          <div 
            v-for="log in testStore.testLogs" 
            :key="log.id"
            :class="[
              'py-0.5',
              log.type === 'success' && 'text-green-400',
              log.type === 'error' && 'text-red-400',
              log.type === 'warning' && 'text-yellow-400',
              log.type === 'info' && 'text-blue-300',
              log.type === 'start' && 'text-cyan-400',
              log.type === 'end' && 'text-gray-500'
            ]"
          >
            <span class="text-gray-500 text-xs">
              {{ new Date(log.timestamp).toLocaleTimeString('en-US', { hour12: false }) }}
            </span>
            <span class="mx-2">│</span>
            <span>{{ log.message }}</span>
            <span v-if="log.data && typeof log.data === 'object'" class="text-gray-400 text-xs block mr-16 mt-1">
              {{ JSON.stringify(log.data, null, 2).substring(0, 200) }}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Export Button when tests completed -->
    <Card v-if="testStore.testsCompleted && !testStore.isRunning && stats.passed + stats.failed > 0" class="bg-gradient-to-r from-green-900/30 to-blue-900/30 border-green-700">
      <CardContent class="p-4">
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <CheckCircle2 class="h-6 w-6 text-green-400" />
            <div>
              <p class="font-medium text-green-100">تم الانتهاء من الاختبارات!</p>
              <p class="text-sm text-gray-400">{{ stats.passed }} نجح | {{ stats.failed }} فشل</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <Button 
              @click="saveForComparison()"
              variant="outline"
              class="border-blue-500 text-blue-400 hover:bg-blue-900/30"
            >
              <Save class="h-4 w-4 ml-2" />
              حفظ للمقارنة
            </Button>
            <Button 
              @click="exportToPDF()"
              class="bg-green-600 hover:bg-green-700"
            >
              <FileDown class="h-4 w-4 ml-2" />
              تصدير PDF
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Charts & Analysis Section -->
    <div v-if="testStore.testsCompleted && !testStore.isRunning && stats.passed + stats.failed > 0" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Results Chart -->
      <Card>
        <CardHeader>
          <CardTitle>📊 توزيع النتائج</CardTitle>
          <CardDescription>نظرة عامة على نتائج الاختبارات</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartWrapper
            type="doughnut"
            :data="resultsChartData"
            height="300px"
          />
        </CardContent>
      </Card>

      <!-- Category Breakdown -->
      <Card>
        <CardHeader>
          <CardTitle>📈 النتائج حسب الفئة</CardTitle>
          <CardDescription>مقارنة النجاح والفشل لكل فئة</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartWrapper
            type="bar"
            :data="categoryChartData"
            height="300px"
            :options="{
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: {
                    stepSize: 1
                  }
                }
              }
            }"
          />
        </CardContent>
      </Card>
    </div>

    <!-- Intelligent Analysis -->
    <Card v-if="testStore.testsCompleted && !testStore.isRunning && stats.passed + stats.failed > 0" class="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border-blue-700">
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Brain class="h-5 w-5" />
          التحليل الذكي للنتائج
        </CardTitle>
        <CardDescription>تحليل تلقائي لنتائج الفحص وتوصيات</CardDescription>
      </CardHeader>
      <CardContent class="space-y-4">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="text-center p-3 rounded-lg bg-background/50">
            <p class="text-2xl font-bold text-primary">{{ analysis.score }}%</p>
            <p class="text-xs text-muted-foreground">النتيجة الإجمالية</p>
          </div>
          <div class="text-center p-3 rounded-lg bg-background/50">
            <p class="text-2xl font-bold text-success">{{ analysis.passed }}</p>
            <p class="text-xs text-muted-foreground">نجح</p>
          </div>
          <div class="text-center p-3 rounded-lg bg-background/50">
            <p class="text-2xl font-bold text-destructive">{{ analysis.realFailures }}</p>
            <p class="text-xs text-muted-foreground">فشل حقيقي</p>
          </div>
          <div class="text-center p-3 rounded-lg bg-background/50">
            <p class="text-2xl font-bold text-warning">{{ analysis.toolErrors || analysis.networkErrors }}</p>
            <p class="text-xs text-muted-foreground">أخطاء أدوات الفحص</p>
          </div>
        </div>
        
        <div class="p-4 rounded-lg bg-background/50 border border-border">
          <p class="font-medium mb-2">{{ analysis.conclusion }}</p>
          <div v-if="analysis.recommendations.length > 0" class="mt-3 space-y-2">
            <p class="text-sm font-medium text-muted-foreground">التوصيات:</p>
            <ul class="list-disc list-inside space-y-1 text-sm">
              <li v-for="(rec, idx) in analysis.recommendations" :key="idx">{{ rec }}</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Filters & Search -->
    <Card>
      <CardContent class="p-4">
        <div class="flex flex-col sm:flex-row gap-4">
          <!-- Search -->
          <div class="relative flex-1">
            <Search class="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              v-model="searchQuery"
              placeholder="بحث عن اختبار..."
              class="pr-10"
            />
          </div>
          
          <!-- Sort -->
          <select 
            v-model="sortBy"
            class="px-3 py-2 rounded-md border bg-background text-sm"
          >
            <option value="name">ترتيب حسب الاسم</option>
            <option value="status">ترتيب حسب الحالة</option>
            <option value="duration">ترتيب حسب المدة</option>
          </select>
        </div>
      </CardContent>
    </Card>

    <!-- Category Tabs -->
    <Tabs v-model="activeCategory">
      <TabsList class="w-full justify-start overflow-x-auto">
        <TabsTrigger 
          v-for="cat in categories" 
          :key="cat.id"
          :value="cat.id"
          class="flex items-center gap-2"
        >
          <component :is="cat.icon" class="h-4 w-4" />
          {{ cat.label }}
          <Badge variant="secondary" class="text-xs">{{ cat.count.value }}</Badge>
        </TabsTrigger>
      </TabsList>
    </Tabs>

    <!-- Select All -->
    <div class="flex items-center gap-2">
      <input 
        type="checkbox" 
        :checked="allSelected"
        @change="toggleSelectAll"
        class="rounded border-gray-300"
      />
      <span class="text-sm text-muted-foreground">
        تحديد الكل ({{ selectedTests.length }} محدد)
      </span>
    </div>

    <!-- Tests Grid -->
    <div v-if="testStore.isLoading" class="text-center py-12">
      <Spinner size="lg" class="mx-auto mb-4" />
      <p class="text-muted-foreground">جاري تحميل الاختبارات...</p>
    </div>

    <div 
      v-else-if="filteredTests.length === 0" 
      class="text-center py-12"
    >
      <Search class="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
      <p class="text-lg font-medium">لا توجد اختبارات</p>
      <p class="text-muted-foreground">
        {{ searchQuery ? 'جرب البحث بكلمات مختلفة' : 'لا توجد اختبارات في هذه الفئة' }}
      </p>
    </div>

    <div 
      v-else 
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      <div
        v-for="test in filteredTests"
        :key="test.id"
        :class="[
          'p-4 rounded-lg border transition-all cursor-pointer',
          selectedTests.includes(test.id) 
            ? 'border-primary bg-primary/5' 
            : 'hover:border-primary/50'
        ]"
        @click="toggleTestSelection(test.id)"
      >
        <div class="flex items-start gap-3">
          <!-- Checkbox -->
          <input 
            type="checkbox" 
            :checked="selectedTests.includes(test.id)"
            @click.stop
            @change="toggleTestSelection(test.id)"
            class="mt-1 rounded border-gray-300"
          />
          
          <!-- Content -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <component 
                :is="getCategoryIcon(test.category)" 
                class="h-4 w-4 text-muted-foreground"
              />
              <span class="text-xs text-muted-foreground uppercase">
                {{ test.category }}
              </span>
            </div>
            
            <h3 class="font-medium truncate">{{ test.name }}</h3>
            
            <p 
              v-if="test.description" 
              class="text-sm text-muted-foreground mt-1 line-clamp-2"
            >
              {{ test.description }}
            </p>
            
            <div class="flex items-center justify-between mt-3">
              <Badge 
                :variant="test.status === 'passed' ? 'success' : 
                         test.status === 'failed' ? 'destructive' :
                         test.status === 'running' ? 'default' : 'secondary'"
              >
                <component 
                  :is="getStatusIcon(test.status)" 
                  :class="['h-3 w-3 ml-1', test.status === 'running' && 'animate-spin']"
                />
                {{ test.status || 'pending' }}
              </Badge>
              
              <span 
                v-if="test.duration" 
                class="text-xs text-muted-foreground"
              >
                {{ test.duration }}ms
              </span>
            </div>
          </div>
          
          <!-- Run Button -->
          <Button 
            variant="ghost" 
            size="icon"
            @click.stop="runSingleTest(test.id)"
            :disabled="test.status === 'running' || !targetUrl"
          >
            <Play 
              v-if="test.status !== 'running'" 
              class="h-4 w-4"
            />
            <Spinner v-else class="h-4 w-4 animate-spin" />
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

