import { onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSettingsStore } from '@/stores/settings'
import { useNotificationStore } from '@/stores/notifications'

/**
 * Keyboard shortcuts composable
 * Provides global keyboard shortcuts for the application
 */
export function useKeyboard() {
  const router = useRouter()
  const settingsStore = useSettingsStore()
  const notificationStore = useNotificationStore()

  // Shortcut definitions
  const shortcuts = [
    // Navigation
    { key: 'g', ctrl: true, description: 'الذهاب للوحة التحكم', action: () => router.push('/') },
    { key: 'r', ctrl: true, shift: true, description: 'فتح التقارير', action: () => router.push('/reports') },
    { key: ',', ctrl: true, description: 'فتح الإعدادات', action: () => router.push('/settings') },
    
    // Theme
    { key: 'd', ctrl: true, shift: true, description: 'تبديل السمة', action: () => settingsStore.toggleTheme() },
    
    // Search (Escape to close)
    { key: 'Escape', description: 'إغلاق النوافذ', action: () => document.activeElement?.blur() },
    
    // Help
    { key: '?', shift: true, description: 'عرض المساعدة', action: () => showHelp() }
  ]

  function showHelp() {
    notificationStore.info('اضغط Ctrl+G للوحة التحكم، Ctrl+, للإعدادات', {
      title: 'اختصارات لوحة المفاتيح',
      duration: 8000
    })
  }

  function handleKeydown(event) {
    // Ignore if in input/textarea
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) {
      return
    }

    for (const shortcut of shortcuts) {
      const ctrlMatch = shortcut.ctrl ? (event.ctrlKey || event.metaKey) : true
      const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey
      const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase()

      if (ctrlMatch && shiftMatch && keyMatch) {
        event.preventDefault()
        shortcut.action()
        break
      }
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeydown)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown)
  })

  return {
    shortcuts,
    showHelp
  }
}

/**
 * Focus trap composable for modals and dialogs
 */
export function useFocusTrap(containerRef) {
  const focusableSelectors = [
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'a[href]',
    '[tabindex]:not([tabindex="-1"])'
  ].join(', ')

  function getFocusableElements() {
    if (!containerRef.value) return []
    return Array.from(containerRef.value.querySelectorAll(focusableSelectors))
  }

  function handleKeydown(event) {
    if (event.key !== 'Tab') return

    const focusable = getFocusableElements()
    if (focusable.length === 0) return

    const first = focusable[0]
    const last = focusable[focusable.length - 1]

    if (event.shiftKey) {
      if (document.activeElement === first) {
        event.preventDefault()
        last.focus()
      }
    } else {
      if (document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
  }

  function activate() {
    const focusable = getFocusableElements()
    if (focusable.length > 0) {
      focusable[0].focus()
    }
    containerRef.value?.addEventListener('keydown', handleKeydown)
  }

  function deactivate() {
    containerRef.value?.removeEventListener('keydown', handleKeydown)
  }

  return {
    activate,
    deactivate,
    getFocusableElements
  }
}

