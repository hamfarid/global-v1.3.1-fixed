<template>
  <div class="page-wrapper" :class="[`page-${pageName}`, { 'page-loading': isLoading }]">
    <!-- Loading State -->
    <Transition name="fade">
      <div v-if="isLoading" class="page-loader">
        <div class="loader-spinner"></div>
        <p class="loader-text">{{ loadingText }}</p>
      </div>
    </Transition>
    
    <!-- Error Boundary -->
    <ErrorBoundary
      :show-details="showErrorDetails"
      :enable-reporting="enableErrorReporting"
      :on-error="handleError"
      @error="onError"
      @retry="onRetry"
    >
      <!-- Page Header (optional) -->
      <header v-if="showHeader" class="page-header">
        <div class="page-breadcrumb" v-if="breadcrumbs.length">
          <span v-for="(crumb, index) in breadcrumbs" :key="index" class="breadcrumb-item">
            <a v-if="crumb.path" :href="crumb.path" class="breadcrumb-link">
              {{ crumb.label }}
            </a>
            <span v-else class="breadcrumb-current">{{ crumb.label }}</span>
            <span v-if="index < breadcrumbs.length - 1" class="breadcrumb-separator">/</span>
          </span>
        </div>
        
        <div class="page-title-row">
          <h1 class="page-title">
            <span v-if="pageIcon" class="page-icon">{{ pageIcon }}</span>
            {{ pageTitle }}
          </h1>
          
          <div class="page-actions">
            <slot name="actions"></slot>
          </div>
        </div>
        
        <p v-if="pageDescription" class="page-description">
          {{ pageDescription }}
        </p>
      </header>
      
      <!-- Main Content -->
      <main class="page-content" :class="{ 'has-sidebar': hasSidebar }">
        <!-- Sidebar (optional) -->
        <aside v-if="hasSidebar" class="page-sidebar">
          <slot name="sidebar"></slot>
        </aside>
        
        <!-- Content Area -->
        <div class="content-area">
          <slot></slot>
        </div>
      </main>
      
      <!-- Page Footer (optional) -->
      <footer v-if="showFooter" class="page-footer">
        <slot name="footer">
          <div class="footer-meta">
            <span v-if="lastUpdated" class="last-updated">
              آخر تحديث: {{ formatDate(lastUpdated) }}
            </span>
          </div>
        </slot>
      </footer>
    </ErrorBoundary>
    
    <!-- HTTP Error Display -->
    <Transition name="slide-up">
      <div v-if="httpError" class="http-error-overlay">
        <ErrorPages 
          :code="httpError.code" 
          :message="httpError.message"
          :error-id="httpError.errorId"
          :retry-after="httpError.retryAfter"
          @retry="clearHttpError"
        />
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, provide, onMounted, onUnmounted, watch } from 'vue'
import ErrorBoundary from './ErrorBoundary.vue'
import ErrorPages from './ErrorPages.vue'

const props = defineProps({
  // Page identification
  pageName: {
    type: String,
    required: true
  },
  pageTitle: {
    type: String,
    default: ''
  },
  pageDescription: {
    type: String,
    default: ''
  },
  pageIcon: {
    type: String,
    default: ''
  },
  
  // Layout options
  showHeader: {
    type: Boolean,
    default: true
  },
  showFooter: {
    type: Boolean,
    default: false
  },
  hasSidebar: {
    type: Boolean,
    default: false
  },
  
  // Breadcrumbs
  breadcrumbs: {
    type: Array,
    default: () => []
  },
  
  // Loading state
  loading: {
    type: Boolean,
    default: false
  },
  loadingText: {
    type: String,
    default: 'جاري التحميل...'
  },
  
  // Error handling
  showErrorDetails: {
    type: Boolean,
    default: import.meta.env.DEV
  },
  enableErrorReporting: {
    type: Boolean,
    default: true
  },
  
  // Meta
  lastUpdated: {
    type: [Date, String],
    default: null
  }
})

const emit = defineEmits(['error', 'retry', 'load', 'unload'])

// State
const isLoading = ref(props.loading)
const httpError = ref(null)

// Watch loading prop
watch(() => props.loading, (val) => {
  isLoading.value = val
})

// HTTP Error handler
const setHttpError = (code, message = '', errorId = '', retryAfter = 0) => {
  httpError.value = {
    code: String(code),
    message,
    errorId: errorId || `HTTP_${Date.now()}`,
    retryAfter
  }
}

const clearHttpError = () => {
  httpError.value = null
  emit('retry')
}

// Error handler
const handleError = (error, info, errorId) => {
  // Check if it's an HTTP error
  if (error.response?.status) {
    setHttpError(
      error.response.status,
      error.response.data?.message || error.message,
      errorId
    )
  }
}

const onError = (errorData) => {
  emit('error', errorData)
}

const onRetry = () => {
  emit('retry')
}

// Date formatter
const formatDate = (date) => {
  const d = new Date(date)
  return d.toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Provide page context to children
provide('pageWrapper', {
  pageName: computed(() => props.pageName),
  setLoading: (val) => { isLoading.value = val },
  setHttpError,
  clearHttpError
})

// Lifecycle
onMounted(() => {
  emit('load')
  
  // Log page view
  console.log(`📄 Page loaded: ${props.pageName}`)
})

onUnmounted(() => {
  emit('unload')
})

// Expose methods
defineExpose({
  setLoading: (val) => { isLoading.value = val },
  setHttpError,
  clearHttpError
})
</script>

<style scoped>
.page-wrapper {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
}

/* Loading State */
.page-loader {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(10, 10, 15, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.loader-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(0, 255, 136, 0.2);
  border-top-color: #00ff88;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loader-text {
  margin-top: 1rem;
  color: #888;
  font-size: 1rem;
}

/* Page Header */
.page-header {
  padding: 1.5rem 2rem;
  background: rgba(26, 26, 46, 0.5);
  border-bottom: 1px solid #2a2a4a;
}

.page-breadcrumb {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  font-size: 0.85rem;
}

.breadcrumb-link {
  color: #00d4ff;
  text-decoration: none;
  transition: color 0.2s;
}

.breadcrumb-link:hover {
  color: #00ff88;
}

.breadcrumb-current {
  color: #888;
}

.breadcrumb-separator {
  color: #444;
}

.page-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}

.page-title {
  font-size: 1.75rem;
  color: #fff;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.page-icon {
  font-size: 1.5rem;
}

.page-actions {
  display: flex;
  gap: 0.75rem;
}

.page-description {
  color: #888;
  margin: 0.75rem 0 0;
  font-size: 0.95rem;
}

/* Page Content */
.page-content {
  flex: 1;
  padding: 2rem;
  display: flex;
  gap: 2rem;
}

.page-content.has-sidebar {
  display: grid;
  grid-template-columns: 280px 1fr;
}

.page-sidebar {
  background: rgba(26, 26, 46, 0.5);
  border: 1px solid #2a2a4a;
  border-radius: 12px;
  padding: 1.5rem;
  height: fit-content;
  position: sticky;
  top: 1rem;
}

.content-area {
  flex: 1;
  min-width: 0;
}

/* Page Footer */
.page-footer {
  padding: 1.5rem 2rem;
  background: rgba(26, 26, 46, 0.3);
  border-top: 1px solid #2a2a4a;
}

.footer-meta {
  display: flex;
  justify-content: flex-end;
}

.last-updated {
  color: #666;
  font-size: 0.85rem;
}

/* HTTP Error Overlay */
.http-error-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10000;
  background: #0a0a0f;
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

/* Responsive */
@media (max-width: 1024px) {
  .page-content.has-sidebar {
    grid-template-columns: 1fr;
  }
  
  .page-sidebar {
    position: static;
  }
}

@media (max-width: 768px) {
  .page-header,
  .page-content,
  .page-footer {
    padding: 1rem;
  }
  
  .page-title {
    font-size: 1.5rem;
  }
  
  .page-title-row {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>

