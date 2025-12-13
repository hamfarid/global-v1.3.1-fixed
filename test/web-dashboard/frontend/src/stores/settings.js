import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'security-dashboard-settings'

export const useSettingsStore = defineStore('settings', () => {
  // Default settings
  const defaultSettings = {
    theme: 'dark',
    language: 'ar',
    autoRefresh: true,
    refreshInterval: 30, // seconds
    notifications: {
      enabled: true,
      sound: true,
      desktop: false,
      onSuccess: true,
      onError: true,
      onWarning: true
    },
    display: {
      compactMode: false,
      showTestDescriptions: true,
      animationsEnabled: true,
      showTimestamps: true
    },
    api: {
      baseUrl: 'http://localhost:1005/api',
      timeout: 30000
    },
    tests: {
      parallelExecution: false,
      maxParallelTests: 3,
      autoSaveResults: true,
      defaultCategory: 'all'
    }
  }

  // State
  const settings = ref(loadSettings())
  const isLoading = ref(false)

  // Getters
  const theme = computed(() => settings.value.theme)
  const language = computed(() => settings.value.language)
  const notificationsEnabled = computed(() => settings.value.notifications.enabled)
  const autoRefreshEnabled = computed(() => settings.value.autoRefresh)
  const compactMode = computed(() => settings.value.display.compactMode)

  // Load settings from localStorage
  function loadSettings() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        return { ...defaultSettings, ...JSON.parse(saved) }
      }
    } catch (err) {
      console.error('Failed to load settings:', err)
    }
    return { ...defaultSettings }
  }

  // Save settings to localStorage
  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings.value))
    } catch (err) {
      console.error('Failed to save settings:', err)
    }
  }

  // Update a setting
  function updateSetting(path, value) {
    const keys = path.split('.')
    let obj = settings.value
    
    for (let i = 0; i < keys.length - 1; i++) {
      obj = obj[keys[i]]
    }
    
    obj[keys[keys.length - 1]] = value
    saveSettings()
  }

  // Reset to defaults
  function resetToDefaults() {
    settings.value = { ...defaultSettings }
    saveSettings()
  }

  // Theme management
  function setTheme(newTheme) {
    settings.value.theme = newTheme
    applyTheme(newTheme)
    saveSettings()
  }

  function toggleTheme() {
    const newTheme = settings.value.theme === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
  }

  function applyTheme(theme) {
    const html = document.documentElement
    if (theme === 'dark') {
      html.classList.add('dark')
    } else {
      html.classList.remove('dark')
    }
  }

  // Language management
  function setLanguage(lang) {
    settings.value.language = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = lang
    saveSettings()
  }

  // Export settings
  function exportSettings() {
    const data = JSON.stringify(settings.value, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    
    const a = document.createElement('a')
    a.href = url
    a.download = 'dashboard-settings.json'
    a.click()
    
    URL.revokeObjectURL(url)
  }

  // Import settings
  function importSettings(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target.result)
          settings.value = { ...defaultSettings, ...imported }
          saveSettings()
          applyTheme(settings.value.theme)
          setLanguage(settings.value.language)
          resolve(true)
        } catch (err) {
          reject(new Error('Invalid settings file'))
        }
      }
      
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsText(file)
    })
  }

  // Watch for changes and auto-save
  watch(settings, saveSettings, { deep: true })

  // Apply initial theme
  applyTheme(settings.value.theme)

  return {
    // State
    settings,
    isLoading,
    
    // Getters
    theme,
    language,
    notificationsEnabled,
    autoRefreshEnabled,
    compactMode,
    
    // Actions
    updateSetting,
    resetToDefaults,
    setTheme,
    toggleTheme,
    setLanguage,
    exportSettings,
    importSettings
  }
})

