import { ref } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

/**
 * Composable for global error handling
 */
export function useErrorHandler() {
  const notificationStore = useNotificationStore()
  const error = ref(null)
  const isError = ref(false)

  /**
   * Handle and display error
   * @param {Error|string} err - Error object or message
   * @param {Object} options - Error handling options
   */
  function handleError(err, options = {}) {
    const {
      showNotification = true,
      logToConsole = true,
      silent = false
    } = options

    const message = err?.message || err || 'حدث خطأ غير متوقع'
    error.value = message
    isError.value = true

    if (logToConsole) {
      console.error('Error:', err)
    }

    if (showNotification && !silent) {
      notificationStore.error(message)
    }

    return message
  }

  /**
   * Clear error state
   */
  function clearError() {
    error.value = null
    isError.value = false
  }

  /**
   * Handle async errors
   * @param {Function} fn - Async function to execute
   * @param {Object} options - Error handling options
   */
  async function withErrorHandling(fn, options = {}) {
    try {
      clearError()
      return await fn()
    } catch (err) {
      return handleError(err, options)
    }
  }

  /**
   * Create error handler wrapper
   * @param {Function} fn - Function to wrap
   * @param {Object} options - Error handling options
   */
  function wrapWithErrorHandling(fn, options = {}) {
    return async (...args) => {
      return withErrorHandling(() => fn(...args), options)
    }
  }

  return {
    error,
    isError,
    handleError,
    clearError,
    withErrorHandling,
    wrapWithErrorHandling
  }
}

export default useErrorHandler

