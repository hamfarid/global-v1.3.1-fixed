import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'

export const useTestStore = defineStore('tests', () => {
  // State
  const tests = ref([])
  const testResults = ref({})
  const runningTests = ref([]) // Changed from Set to Array for better reactivity
  const loading = ref(false)
  const error = ref(null)
  const testLogs = ref([]) // Terminal-like logs for test output
  const currentTestId = ref(null)
  const testsCompleted = ref(false) // Flag to show export button
  const batchRunning = ref(false) // Flag to track batch run in progress
  const batchProgress = ref({ current: 0, total: 0 }) // Progress tracking
  
  const stats = ref({
    totalTests: 67,
    totalPassed: 0,
    totalWarnings: 0,
    totalFailed: 0
  })

  // Getters
  const passedTests = computed(() => 
    Object.values(testResults.value).filter(r => r.status === 'passed').length
  )
  
  const failedTests = computed(() => 
    Object.values(testResults.value).filter(r => r.status === 'failed').length
  )
  
  const warningTests = computed(() => 
    Object.values(testResults.value).filter(r => r.status === 'warning').length
  )

  const testsByCategory = computed(() => {
    const categories = {}
    tests.value.forEach(test => {
      const cat = test.category || 'Other'
      if (!categories[cat]) {
        categories[cat] = []
      }
      categories[cat].push(test)
    })
    return categories
  })

  // All tests with their results merged
  const allTests = computed(() => {
    return tests.value.map(test => {
      const result = testResults.value[test.id] || {}
      return {
        ...test,
        ...result,
        // Ensure status is always set - default to 'pending' if not set
        status: result.status || test.status || 'pending'
      }
    })
  })

  // Computed getters for UI
  const isLoading = computed(() => loading.value)
  const isRunning = computed(() => batchRunning.value || runningTests.value.length > 0)
  const runningProgress = computed(() => {
    if (batchProgress.value.total === 0) return 0
    return Math.round((batchProgress.value.current / batchProgress.value.total) * 100)
  })

  // Get tests by category - function version
  function getTestsByCategory(category) {
    if (!category || category === 'all') return allTests.value
    return allTests.value.filter(t => 
      (t.category || '').toLowerCase() === category.toLowerCase()
    )
  }

  // Actions
  async function loadTests() {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.get('/tests')
      const loadedTests = response.data.tests || []
      // Ensure all tests have a status (default to 'pending')
      tests.value = loadedTests.map(test => ({
        ...test,
        status: test.status || 'pending'
      }))
      stats.value.totalTests = tests.value.length
    } catch (err) {
      console.error('Failed to load tests:', err)
      error.value = err.message
      // Use mock data if API fails
      const mockTests = getMockTests()
      tests.value = mockTests.map(test => ({
        ...test,
        status: test.status || 'pending'
      }))
    } finally {
      loading.value = false
    }
  }

  async function loadStats() {
    try {
      const response = await api.get('/stats')
      if (response.data) {
        stats.value = { ...stats.value, ...response.data }
      }
    } catch (err) {
      console.error('Failed to load stats:', err)
    }
  }

  // Add log entry
  function addLog(type, message, testId = null, data = null) {
    const logEntry = {
      id: Date.now() + Math.random(),
      timestamp: new Date().toISOString(),
      type, // 'info', 'success', 'error', 'warning', 'start', 'end'
      message,
      testId,
      data
    }
    testLogs.value.push(logEntry)
    // Keep only last 500 logs
    if (testLogs.value.length > 500) {
      testLogs.value.shift()
    }
  }

  function clearLogs() {
    testLogs.value = []
  }

  async function runTest(testId, targetUrl) {
    if (!targetUrl) {
      throw new Error('الرجاء إدخال عنوان URL المستهدف')
    }
    
    const test = tests.value.find(t => t.id === testId)
    const testName = test?.name || testId
    
    if (!runningTests.value.includes(testId)) {
      runningTests.value.push(testId)
    }
    currentTestId.value = testId
    testsCompleted.value = false
    
    // Set status to running immediately
    testResults.value[testId] = {
      status: 'running',
      timestamp: new Date().toISOString()
    }
    
    addLog('start', `▶️ بدء الاختبار: ${testName}`, testId)
    addLog('info', `🔗 الهدف: ${targetUrl}`, testId)
    
    try {
      const response = await api.post(`/run-test/${testId}`, { targetUrl })
      
      // Extract data from response - API returns { success, message, data: { testId, testName, result } }
      const responseData = response.data.data || response.data
      const resultData = responseData.result || responseData
      const output = resultData.output || responseData.output || ''
      
      // Determine status from result
      let status = 'passed'
      if (resultData.status === 'error' || resultData.hasErrors) {
        status = 'failed'
      } else if (resultData.status === 'warning' || resultData.hasWarnings) {
        status = 'warning'
      } else if (resultData.status === 'passed' || resultData.hasSuccess) {
        status = 'passed'
      }
      
      testResults.value[testId] = {
        status,
        result: resultData,
        output: output,
        timestamp: new Date().toISOString()
      }
      
      if (status === 'passed') {
        addLog('success', `✅ نجح: ${testName}`, testId)
      } else if (status === 'warning') {
        addLog('warning', `⚠️ تحذير: ${testName}`, testId)
      } else {
        addLog('error', `❌ فشل: ${testName}`, testId)
      }
      
      // Add output if available
      if (output) {
        // Split output into lines and add each as a separate log
        const lines = output.split('\n').filter(l => l.trim())
        lines.slice(0, 10).forEach(line => {
          addLog('info', line, testId)
        })
        if (lines.length > 10) {
          addLog('info', `... و ${lines.length - 10} سطر آخر`, testId)
        }
      }
      
      updateStats()
      return response.data
    } catch (err) {
      testResults.value[testId] = {
        status: 'failed',
        error: err.message,
        timestamp: new Date().toISOString()
      }
      addLog('error', `❌ خطأ في ${testName}: ${err.message}`, testId)
      updateStats()
      throw err
    } finally {
      const index = runningTests.value.indexOf(testId)
      if (index > -1) {
        runningTests.value.splice(index, 1)
      }
      addLog('end', `⏹️ انتهى: ${testName}`, testId)
      currentTestId.value = null
      
      // Mark tests as completed when no more running
      if (runningTests.value.length === 0) {
        testsCompleted.value = true
      }
    }
  }

  async function runAllTests(targetUrl) {
    if (!targetUrl) {
      throw new Error('الرجاء إدخال عنوان URL المستهدف')
    }
    
    loading.value = true
    batchRunning.value = true
    testsCompleted.value = false
    clearLogs()
    
    const allTestsList = tests.value
    const totalTests = allTestsList.length
    
    // Initialize progress tracking
    batchProgress.value = { current: 0, total: totalTests }
    
    addLog('start', `🚀 بدء تشغيل ${totalTests} اختبار...`, null)
    addLog('info', `🔗 الهدف: ${targetUrl}`, null)
    
    let completed = 0
    let passed = 0
    let failed = 0
    
    try {
      // Run tests sequentially to show progress
      for (const test of allTestsList) {
        try {
          await runTest(test.id, targetUrl)
          const result = testResults.value[test.id]
          if (result?.status === 'passed') {
            passed++
          } else if (result?.status === 'failed' || result?.status === 'error') {
            failed++
          }
        } catch (err) {
          failed++
          addLog('error', `❌ خطأ في ${test.name}: ${err.message}`, test.id)
        }
        
        completed++
        batchProgress.value = { current: completed, total: totalTests }
        
        // Add progress log every 5 tests
        if (completed % 5 === 0 || completed === totalTests) {
          const progress = Math.round((completed / totalTests) * 100)
          addLog('info', `📊 التقدم: ${completed}/${totalTests} (${progress}%)`, null)
        }
      }
      
      addLog('success', `✅ اكتمل التشغيل: ${passed} نجح، ${failed} فشل`, null)
      
      updateStats()
      testsCompleted.value = true
      
      return {
        total: totalTests,
        passed,
        failed,
        completed
      }
    } finally {
      loading.value = false
      batchRunning.value = false
      runningTests.value = []
    }
  }

  async function runAnalysis(url) {
    try {
      const response = await api.post('/analysis/comprehensive', { targetUrl: url })
      return response.data.results
    } catch (err) {
      console.error('Analysis failed:', err)
      // Extract error message properly
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'فشل التحليل'
      throw new Error(errorMessage)
    }
  }

  function updateStats() {
    stats.value.totalPassed = passedTests.value
    stats.value.totalFailed = failedTests.value
    stats.value.totalWarnings = warningTests.value
  }

  function clearResults() {
    testResults.value = {}
    updateStats()
  }

  // Save test results for comparison
  async function saveResultsForComparison(targetUrl, reportName = null) {
    const testsWithResults = allTests.value
    const passed = testsWithResults.filter(t => t.status === 'passed').length
    const failed = testsWithResults.filter(t => t.status === 'failed' || t.status === 'error').length
    const warnings = testsWithResults.filter(t => t.status === 'warning').length
    const total = testsWithResults.length
    
    // Calculate score (passed tests percentage with warnings as partial)
    const score = total > 0 
      ? Math.round(((passed + warnings * 0.5) / total) * 100)
      : 0
    
    const report = {
      name: reportName || `Security Scan - ${new Date().toLocaleDateString('ar-SA')}`,
      targetUrl: targetUrl,
      timestamp: new Date().toISOString(),
      score: score,
      passed: passed,
      failed: failed,
      warnings: warnings,
      total: total,
      tests: testsWithResults.map(t => ({
        id: t.id,
        name: t.name,
        category: t.category,
        status: t.status || 'pending',
        duration: t.duration,
        output: t.output
      })),
      logs: testLogs.value.slice(-50) // Last 50 logs
    }
    
    try {
      const response = await api.post('/reports', {
        runId: `run_${Date.now()}`,
        testResults: report.tests,
        metadata: {
          name: report.name,
          targetUrl: report.targetUrl,
          score: report.score,
          passed: report.passed,
          failed: report.failed,
          warnings: report.warnings
        }
      })
      
      addLog('success', `💾 تم حفظ التقرير: ${report.name}`, null)
      return response.data
    } catch (err) {
      console.error('Failed to save report:', err)
      addLog('error', `❌ فشل حفظ التقرير: ${err.message}`, null)
      throw err
    }
  }

  // Get saved reports for comparison
  async function getSavedReports() {
    try {
      const response = await api.get('/reports')
      return response.data.reports || []
    } catch (err) {
      console.error('Failed to load reports:', err)
      return []
    }
  }

  // Mock data for development
  function getMockTests() {
    return [
      { id: 'security-headers', name: 'Security Headers Check', category: 'Security' },
      { id: 'ssl-check', name: 'SSL Certificate Analysis', category: 'Security' },
      { id: 'xss-scan', name: 'XSS Vulnerability Scan', category: 'Security' },
      { id: 'sql-injection', name: 'SQL Injection Test', category: 'Security' },
      { id: 'csrf-check', name: 'CSRF Protection Check', category: 'Security' },
      { id: 'performance-basic', name: 'Basic Performance Test', category: 'Performance' },
      { id: 'load-test', name: 'Load Testing', category: 'Performance' },
      { id: 'lighthouse', name: 'Lighthouse Audit', category: 'Performance' },
      { id: 'dns-lookup', name: 'DNS Lookup', category: 'Recon' },
      { id: 'whois', name: 'WHOIS Lookup', category: 'Recon' },
      { id: 'tech-stack', name: 'Technology Stack Detection', category: 'Recon' },
      { id: 'port-scan', name: 'Port Scanning', category: 'Network' }
    ]
  }

  return {
    // State
    tests,
    testResults,
    runningTests,
    loading,
    error,
    stats,
    testLogs,
    currentTestId,
    testsCompleted,
    
    // Getters
    allTests,
    passedTests,
    failedTests,
    warningTests,
    testsByCategory,
    isLoading,
    isRunning,
    runningProgress,
    getTestsByCategory,
    
    // Actions
    loadTests,
    loadStats,
    runTest,
    runAllTests,
    runAnalysis,
    clearResults,
    addLog,
    clearLogs,
    saveResultsForComparison,
    getSavedReports
  }
})

