import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { generateId } from '@/lib/utils'

export const useNotificationStore = defineStore('notifications', () => {
  // State
  const notifications = ref([])
  const toasts = ref([])
  
  // Config
  const defaultDuration = 5000 // 5 seconds

  // Getters
  const unreadCount = computed(() => 
    notifications.value.filter(n => !n.read).length
  )

  const sortedNotifications = computed(() => 
    [...notifications.value].sort((a, b) => 
      new Date(b.timestamp) - new Date(a.timestamp)
    )
  )

  // Actions
  function addNotification(notification) {
    const newNotification = {
      id: generateId('notif'),
      timestamp: new Date().toISOString(),
      read: false,
      ...notification
    }
    
    notifications.value.unshift(newNotification)
    
    // Keep only last 100 notifications
    if (notifications.value.length > 100) {
      notifications.value = notifications.value.slice(0, 100)
    }
    
    return newNotification.id
  }

  function markAsRead(id) {
    const notification = notifications.value.find(n => n.id === id)
    if (notification) {
      notification.read = true
    }
  }

  function markAllAsRead() {
    notifications.value.forEach(n => {
      n.read = true
    })
  }

  function removeNotification(id) {
    const index = notifications.value.findIndex(n => n.id === id)
    if (index > -1) {
      notifications.value.splice(index, 1)
    }
  }

  function clearAll() {
    notifications.value = []
  }

  // Toast Methods
  function showToast(options) {
    const toast = {
      id: generateId('toast'),
      timestamp: new Date().toISOString(),
      duration: options.duration || defaultDuration,
      ...options
    }
    
    toasts.value.push(toast)
    
    // Auto remove after duration
    if (toast.duration > 0) {
      setTimeout(() => {
        removeToast(toast.id)
      }, toast.duration)
    }
    
    return toast.id
  }

  function removeToast(id) {
    const index = toasts.value.findIndex(t => t.id === id)
    if (index > -1) {
      toasts.value.splice(index, 1)
    }
  }

  // Convenience methods for toasts
  function success(message, options = {}) {
    return showToast({
      type: 'success',
      title: 'نجاح',
      message,
      ...options
    })
  }

  function error(message, options = {}) {
    return showToast({
      type: 'error',
      title: 'خطأ',
      message,
      duration: 8000, // Errors stay longer
      ...options
    })
  }

  function warning(message, options = {}) {
    return showToast({
      type: 'warning',
      title: 'تحذير',
      message,
      ...options
    })
  }

  function info(message, options = {}) {
    return showToast({
      type: 'info',
      title: 'معلومة',
      message,
      ...options
    })
  }

  return {
    // State
    notifications,
    toasts,
    
    // Getters
    unreadCount,
    sortedNotifications,
    
    // Notification Actions
    addNotification,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll,
    
    // Toast Actions
    showToast,
    removeToast,
    success,
    error,
    warning,
    info
  }
})

