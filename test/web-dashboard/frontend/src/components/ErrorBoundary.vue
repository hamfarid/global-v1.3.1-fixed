<script setup>
import { ref, onErrorCaptured, computed } from 'vue'
import { AlertTriangle, RefreshCw, Home, Copy, ChevronDown, ChevronUp } from 'lucide-vue-next'
import { Button, Card, CardContent, Badge, Alert } from '@/components/ui'

const props = defineProps({
  showDetails: {
    type: Boolean,
    default: import.meta.env.DEV
  },
  enableReporting: {
    type: Boolean,
    default: true
  },
  onError: {
    type: Function,
    default: null
  }
})

const emit = defineEmits(['error', 'retry', 'report'])

// State
const hasError = ref(false)
const errorMessage = ref('')
const errorInfo = ref('')
const errorId = ref('')
const detailsExpanded = ref(false)

// Generate unique error ID
function generateErrorId() {
  return `ERR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

// Error captured hook
onErrorCaptured((error, instance, info) => {
  hasError.value = true
  errorMessage.value = error.message || 'خطأ غير معروف'
  errorInfo.value = `${error.stack || ''}\n\nComponent: ${info}`
  errorId.value = generateErrorId()
  
  // Log error
  console.error('🚨 ErrorBoundary caught error:', {
    error,
    component: info,
    errorId: errorId.value
  })
  
  // Call custom error handler
  if (props.onError) {
    props.onError(error, info, errorId.value)
  }
  
  // Emit error event
  emit('error', {
    error,
    info,
    errorId: errorId.value,
    timestamp: new Date().toISOString()
  })
  
  // Report to error tracking service
  reportToService(error, info)
  
  // Prevent error from propagating
  return false
})

// Report error to tracking service
async function reportToService(error, info) {
  try {
    const errorReport = {
      message: error.message,
      stack: error.stack,
      component: info,
      errorId: errorId.value,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString()
    }
    
    // Send to backend (if endpoint exists)
    await fetch('/api/errors/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(errorReport)
    }).catch(() => {
      // Silently fail if endpoint doesn't exist
    })
  } catch (e) {
    console.error('Failed to report error:', e)
  }
}

// Toggle details
function toggleDetails() {
  detailsExpanded.value = !detailsExpanded.value
}

// Retry action
function retry() {
  hasError.value = false
  errorMessage.value = ''
  errorInfo.value = ''
  errorId.value = ''
  detailsExpanded.value = false
  emit('retry')
}

// Go home
function goHome() {
  window.location.href = '/'
}

// Report error
function reportError() {
  const subject = encodeURIComponent(`Error Report: ${errorId.value}`)
  const body = encodeURIComponent(`
Error ID: ${errorId.value}
Message: ${errorMessage.value}
URL: ${window.location.href}
Time: ${new Date().toISOString()}

Stack Trace:
${errorInfo.value}
  `.trim())
  
  window.open(`mailto:support@example.com?subject=${subject}&body=${body}`)
  emit('report', errorId.value)
}

// Copy error ID
async function copyErrorId() {
  try {
    await navigator.clipboard.writeText(errorId.value)
    // You could use a toast notification here
    alert('تم نسخ معرف الخطأ')
  } catch (e) {
    console.error('Copy failed:', e)
  }
}
</script>

<template>
  <div class="error-boundary">
    <!-- Error State -->
    <div v-if="hasError" class="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card class="w-full max-w-2xl">
        <CardContent class="p-8 text-center">
          <!-- Error Icon -->
          <div class="mx-auto mb-6 p-4 rounded-full bg-destructive/10 w-fit">
            <AlertTriangle class="h-16 w-16 text-destructive" />
          </div>
          
          <!-- Error Title -->
          <h1 class="text-3xl font-bold text-destructive mb-4">
            حدث خطأ غير متوقع
          </h1>
          
          <!-- Error Message -->
          <p class="text-muted-foreground mb-6 text-lg">
            {{ errorMessage || 'عذراً، حدث خطأ أثناء تحميل هذا المحتوى.' }}
          </p>
          
          <!-- Error ID -->
          <div v-if="errorId" class="flex items-center justify-center gap-2 mb-6">
            <span class="text-sm text-muted-foreground">معرف الخطأ:</span>
            <Badge variant="secondary" class="font-mono text-xs">
              {{ errorId }}
            </Badge>
            <Button
              variant="ghost"
              size="icon"
              @click="copyErrorId"
              class="h-6 w-6"
              title="نسخ معرف الخطأ"
            >
              <Copy class="h-4 w-4" />
            </Button>
          </div>
          
          <!-- Error Details (Development Only) -->
          <div v-if="showDetails && errorInfo" class="mb-6">
            <Button
              variant="outline"
              size="sm"
              @click="toggleDetails"
              class="mb-3"
            >
              <ChevronDown 
                v-if="!detailsExpanded" 
                class="h-4 w-4 ml-2"
              />
              <ChevronUp 
                v-else 
                class="h-4 w-4 ml-2"
              />
              {{ detailsExpanded ? 'إخفاء التفاصيل' : 'عرض التفاصيل' }}
            </Button>
            
            <div v-if="detailsExpanded" class="mt-3">
              <Alert variant="destructive" class="text-right">
                <pre class="text-xs overflow-auto max-h-64 font-mono text-left">{{ errorInfo }}</pre>
              </Alert>
            </div>
          </div>
          
          <!-- Actions -->
          <div class="flex items-center justify-center gap-3 flex-wrap">
            <Button @click="retry" size="lg">
              <RefreshCw class="h-4 w-4 ml-2" />
              إعادة المحاولة
            </Button>
            <Button variant="outline" @click="goHome" size="lg">
              <Home class="h-4 w-4 ml-2" />
              العودة للرئيسية
            </Button>
            <Button 
              v-if="enableReporting"
              variant="outline" 
              @click="reportError" 
              size="lg"
            >
              الإبلاغ عن المشكلة
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
    
    <!-- Normal Content -->
    <slot v-else />
  </div>
</template>

<style scoped>
.error-boundary {
  width: 100%;
  height: 100%;
}
</style>
