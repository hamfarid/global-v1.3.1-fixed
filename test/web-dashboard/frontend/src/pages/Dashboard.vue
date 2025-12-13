<script setup>
import { ref, computed, onMounted } from 'vue'
import { useTestStore } from '@/stores/tests'
import { useNotificationStore } from '@/stores/notifications'
import api from '@/services/api'

// Icons
import { 
  Shield, 
  Search, 
  TestTube2, 
  BarChart3, 
  GitCompare, 
  Brain, 
  AlertTriangle,
  Wifi,
  WifiOff,
  Play,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Zap,
  RefreshCw
} from 'lucide-vue-next'

// UI Components
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Input,
  Select,
  Badge,
  Progress,
  Spinner,
  Alert,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Separator
} from '@/components/ui'

// Dashboard Components
import StatsCard from '@/components/dashboard/StatsCard.vue'
import TestCard from '@/components/dashboard/TestCard.vue'
import VpnControl from '@/components/dashboard/VpnControl.vue'
import AnalysisResults from '@/components/dashboard/AnalysisResults.vue'

// Stores
const testStore = useTestStore()
const notificationStore = useNotificationStore()

// State
const activeTab = ref('analysis')
const analysisUrl = ref('')
const analysisRunning = ref(false)
const analysisResults = ref(null)
const dnsRunning = ref(false)
const dnsResults = ref(null)

// VPN Options
const vpnOptions = [
  { value: 'tor', label: '🧅 Tor Network' },
  { value: 'proxychains', label: '⛓️ Proxychains' },
  { value: 'custom', label: '🔧 Custom Proxy' }
]

// Tab Items
const tabItems = [
  { value: 'analysis', label: 'التحليل الأولي', icon: Search },
  { value: 'tests', label: 'الاختبارات', icon: TestTube2 },
  { value: 'monitoring', label: 'المراقبة', icon: BarChart3 },
  { value: 'comparison', label: 'المقارنة', icon: GitCompare },
  { value: 'intelligent-report', label: 'التقرير الذكي', icon: Brain },
  { value: 'errors', label: 'الأخطاء', icon: AlertTriangle }
]

// Computed
const stats = computed(() => testStore.stats)
const tests = computed(() => testStore.tests)
const loading = computed(() => testStore.loading)

// Methods
async function runComprehensiveAnalysis() {
  if (!analysisUrl.value) return
  
  analysisRunning.value = true
  try {
    analysisResults.value = await testStore.runAnalysis(analysisUrl.value)
    notificationStore.success('تم إكمال التحليل بنجاح')
  } catch (error) {
    notificationStore.error('فشل التحليل: ' + error.message)
    analysisResults.value = { error: error.message }
  } finally {
    analysisRunning.value = false
  }
}

// Helper function to extract error message
function getErrorMessage(error) {
  if (!error) return 'خطأ غير معروف'
  if (typeof error === 'string') return error
  if (error.message) return error.message
  if (error.error) return getErrorMessage(error.error)
  if (typeof error === 'object') {
    // Try to find a message property
    if (error.msg) return error.msg
    if (error.message) return error.message
    // If it's an object, stringify it but limit length
    const str = JSON.stringify(error)
    return str.length > 100 ? str.substring(0, 100) + '...' : str
  }
  return String(error)
}

async function runDnsCheck() {
  if (!analysisUrl.value) {
    notificationStore.warning('الرجاء إدخال عنوان URL أولاً')
    return
  }
  
  dnsRunning.value = true
  dnsResults.value = null
  try {
    // Note: api baseURL already includes '/api', so use '/analysis/dns' not '/api/analysis/dns'
    const response = await api.post('/analysis/dns', { targetUrl: analysisUrl.value })
    // Handle response structure: { success: true, results: {...} }
    if (response.data && response.data.results) {
      dnsResults.value = response.data.results
    } else if (response.data) {
      dnsResults.value = response.data
    } else {
      dnsResults.value = response
    }
    notificationStore.success('تم فحص DNS بنجاح')
  } catch (error) {
    console.error('DNS Check Error:', error)
    const errorMessage = error.response?.data?.message || 
                        error.response?.data?.error || 
                        error.message || 
                        'خطأ غير معروف'
    notificationStore.error('فشل فحص DNS: ' + errorMessage)
    dnsResults.value = { error: errorMessage }
  } finally {
    dnsRunning.value = false
  }
}

async function runTest(testId) {
  try {
    await testStore.runTest(testId, analysisUrl.value)
    notificationStore.success('تم تشغيل الاختبار بنجاح')
  } catch (error) {
    notificationStore.error('فشل الاختبار: ' + error.message)
  }
}

async function runAllTests() {
  try {
    await testStore.runAllTests(analysisUrl.value)
    notificationStore.success('تم تشغيل جميع الاختبارات')
  } catch (error) {
    notificationStore.error('فشل تشغيل الاختبارات: ' + error.message)
  }
}

// Lifecycle
onMounted(() => {
  testStore.loadTests()
  testStore.loadStats()
})
</script>

<template>
  <div class="space-y-6">
    <!-- VPN Control -->
    <VpnControl />

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard
        title="إجمالي الاختبارات"
        :value="stats.totalTests"
        :icon="TestTube2"
        variant="default"
      />
      <StatsCard
        title="نجح"
        :value="stats.totalPassed"
        :icon="CheckCircle2"
        variant="success"
      />
      <StatsCard
        title="تحذيرات"
        :value="stats.totalWarnings"
        :icon="AlertCircle"
        variant="warning"
      />
      <StatsCard
        title="فشل"
        :value="stats.totalFailed"
        :icon="XCircle"
        variant="destructive"
      />
    </div>

    <!-- Tab Navigation -->
    <Tabs v-model="activeTab">
      <TabsList class="w-full justify-start bg-muted/50 p-1 rounded-lg flex-wrap">
        <TabsTrigger
          v-for="tab in tabItems"
          :key="tab.value"
          :value="tab.value"
          class="gap-2"
        >
          <component :is="tab.icon" class="h-4 w-4" />
          {{ tab.label }}
        </TabsTrigger>
      </TabsList>

      <!-- Analysis Tab -->
      <TabsContent value="analysis" class="mt-6">
        <Card>
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <Search class="h-5 w-5" />
              التحليل الأولي الشامل
            </CardTitle>
            <CardDescription>
              قم بتحليل شامل للموقع قبل بدء الاختبارات للحصول على معلومات مفصلة عن البنية التحتية والأمان والأداء
            </CardDescription>
          </CardHeader>
          <CardContent class="space-y-4">
            <div class="flex gap-3">
              <Input
                v-model="analysisUrl"
                placeholder="https://example.com"
                class="flex-1"
              />
              <Button
                variant="outline"
                :disabled="!analysisUrl || dnsRunning"
                :loading="dnsRunning"
                @click="runDnsCheck"
              >
                <Globe class="h-4 w-4 ml-2" />
                {{ dnsRunning ? 'جاري الفحص...' : 'فحص DNS' }}
              </Button>
              <Button
                :disabled="!analysisUrl || analysisRunning"
                :loading="analysisRunning"
                @click="runComprehensiveAnalysis"
              >
                <Zap class="h-4 w-4 ml-2" />
                {{ analysisRunning ? 'جاري التحليل...' : 'بدء التحليل الشامل' }}
              </Button>
            </div>

            <!-- DNS Results -->
            <Card v-if="dnsResults" class="bg-muted/30">
              <CardHeader class="pb-3">
                <CardTitle class="text-base flex items-center gap-2">
                  <Globe class="h-4 w-4" />
                  نتائج فحص DNS
                </CardTitle>
              </CardHeader>
              <CardContent class="space-y-3">
                <div v-if="dnsResults && dnsResults.error" class="text-destructive text-sm">
                  ❌ {{ getErrorMessage(dnsResults.error) }}
                </div>
                <div v-else-if="!dnsResults || (typeof dnsResults === 'object' && Object.keys(dnsResults).length === 0)" class="text-muted-foreground text-sm">
                  ⏳ لا توجد نتائج لعرضها
                </div>
                <div v-else-if="dnsResults && typeof dnsResults === 'object' && !dnsResults.hostname && !dnsResults.records && !dnsResults.nameservers && !dnsResults.errors" class="text-xs text-muted-foreground">
                  <p class="font-medium mb-1">البيانات الخام:</p>
                  <pre class="bg-background p-2 rounded text-xs overflow-auto max-h-40">{{ JSON.stringify(dnsResults, null, 2) }}</pre>
                </div>
                <div v-else class="space-y-2 text-sm">
                  <div v-if="dnsResults.hostname" class="flex items-center gap-2">
                    <span class="font-medium">اسم النطاق:</span>
                    <code class="bg-background px-2 py-1 rounded">{{ dnsResults.hostname }}</code>
                  </div>
                  <div v-if="dnsResults.records?.A?.length" class="space-y-1">
                    <span class="font-medium">عنوان IPv4 (A Records):</span>
                    <div class="flex flex-wrap gap-2">
                      <Badge v-for="(ip, idx) in dnsResults.records.A" :key="idx" variant="outline">
                        {{ ip }}
                      </Badge>
                    </div>
                  </div>
                  <div v-if="dnsResults.records?.AAAA?.length" class="space-y-1">
                    <span class="font-medium">عنوان IPv6 (AAAA Records):</span>
                    <div class="flex flex-wrap gap-2">
                      <Badge v-for="(ip, idx) in dnsResults.records.AAAA" :key="idx" variant="outline">
                        {{ ip }}
                      </Badge>
                    </div>
                  </div>
                  <div v-if="dnsResults.records?.MX?.length" class="space-y-1">
                    <span class="font-medium">خوادم البريد (MX Records):</span>
                    <div class="flex flex-wrap gap-2">
                      <Badge v-for="(mx, idx) in dnsResults.records.MX" :key="idx" variant="outline">
                        {{ mx.exchange }} ({{ mx.priority }})
                      </Badge>
                    </div>
                  </div>
                  <div v-if="dnsResults.nameservers?.length" class="space-y-1">
                    <span class="font-medium">خوادم الأسماء (NS Records):</span>
                    <div class="flex flex-wrap gap-2">
                      <Badge v-for="(ns, idx) in dnsResults.nameservers" :key="idx" variant="outline">
                        {{ ns }}
                      </Badge>
                    </div>
                  </div>
                  <div v-if="dnsResults.records?.TXT?.length" class="space-y-1">
                    <span class="font-medium">سجلات TXT:</span>
                    <div class="space-y-1">
                      <code v-for="(txt, idx) in dnsResults.records.TXT" :key="idx" class="block bg-background px-2 py-1 rounded text-xs">
                        {{ txt }}
                      </code>
                    </div>
                  </div>
                  <div v-if="dnsResults.errors?.length" class="text-warning text-xs">
                    <p class="font-medium mb-1">تحذيرات:</p>
                    <ul class="list-disc list-inside space-y-1">
                      <li v-for="(err, idx) in dnsResults.errors" :key="idx">{{ err.type }}: {{ err.error }}</li>
                    </ul>
                  </div>
                  <!-- Fallback: Show raw data if structure is different -->
                  <div v-if="!dnsResults.hostname && !dnsResults.records && !dnsResults.nameservers && !dnsResults.errors && dnsResults && typeof dnsResults === 'object'" class="text-xs text-muted-foreground">
                    <p class="font-medium mb-1">البيانات الخام:</p>
                    <pre class="bg-background p-2 rounded text-xs overflow-auto max-h-40">{{ JSON.stringify(dnsResults, null, 2) }}</pre>
                  </div>
                </div>
              </CardContent>
            </Card>

            <AnalysisResults v-if="analysisResults" :results="analysisResults" />
          </CardContent>
        </Card>
      </TabsContent>

      <!-- Tests Tab -->
      <TabsContent value="tests" class="mt-6">
        <Card>
          <CardHeader>
            <div class="flex items-center justify-between">
              <div>
                <CardTitle class="flex items-center gap-2">
                  <TestTube2 class="h-5 w-5" />
                  الاختبارات الأمنية
                </CardTitle>
                <CardDescription>
                  تشغيل وإدارة جميع اختبارات الأمان والأداء
                </CardDescription>
              </div>
              <div class="flex gap-2">
                <Button variant="outline" size="sm" @click="testStore.loadTests">
                  <RefreshCw class="h-4 w-4" />
                </Button>
                <Button 
                  size="sm" 
                  :disabled="!analysisUrl || loading"
                  @click="runAllTests"
                >
                  <Play class="h-4 w-4 ml-2" />
                  تشغيل الكل
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div v-if="loading" class="text-center py-12">
              <Spinner size="lg" class="mx-auto mb-4" />
              <p class="text-muted-foreground">جاري تحميل الاختبارات...</p>
            </div>

            <div v-else-if="tests.length === 0" class="text-center py-12">
              <TestTube2 class="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
              <p class="text-muted-foreground">لا توجد اختبارات متاحة</p>
            </div>

            <div v-else class="grid gap-3">
              <TestCard
                v-for="test in tests"
                :key="test.id"
                :test="test"
                :running="testStore.runningTests.includes(test.id)"
                :result="testStore.testResults[test.id]"
                @run="runTest(test.id)"
              />
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <!-- Monitoring Tab -->
      <TabsContent value="monitoring" class="mt-6">
        <Card>
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <BarChart3 class="h-5 w-5" />
              المراقبة الحية
            </CardTitle>
            <CardDescription>
              مراقبة الأداء والموارد في الوقت الفعلي
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div class="text-center py-12 text-muted-foreground">
              <BarChart3 class="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p>قم بتشغيل الاختبارات لعرض بيانات المراقبة</p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <!-- Comparison Tab -->
      <TabsContent value="comparison" class="mt-6">
        <Card>
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <GitCompare class="h-5 w-5" />
              مقارنة النتائج
            </CardTitle>
            <CardDescription>
              مقارنة نتائج الاختبارات المختلفة
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div class="text-center py-12 text-muted-foreground">
              <GitCompare class="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p>اختر اختبارين للمقارنة بينهما</p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <!-- Intelligent Report Tab -->
      <TabsContent value="intelligent-report" class="mt-6">
        <Card>
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <Brain class="h-5 w-5" />
              التقرير الذكي
            </CardTitle>
            <CardDescription>
              تحليل ذكي وتوصيات مخصصة بناءً على نتائج الاختبارات
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div class="text-center py-12 text-muted-foreground">
              <Brain class="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p>قم بتشغيل التحليل الشامل للحصول على التقرير الذكي</p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <!-- Errors Tab -->
      <TabsContent value="errors" class="mt-6">
        <Card>
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <AlertTriangle class="h-5 w-5" />
              سجل الأخطاء
            </CardTitle>
            <CardDescription>
              عرض وتحليل الأخطاء المكتشفة
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert variant="info" title="لا توجد أخطاء">
              لم يتم اكتشاف أي أخطاء حتى الآن. قم بتشغيل الاختبارات لاكتشاف المشاكل المحتملة.
            </Alert>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  </div>
</template>

