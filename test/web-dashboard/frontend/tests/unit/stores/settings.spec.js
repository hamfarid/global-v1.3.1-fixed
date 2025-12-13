import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useSettingsStore } from '@/stores/settings'

describe('Settings Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  describe('Initial State', () => {
    it('should have correct default settings', () => {
      const store = useSettingsStore()
      
      expect(store.settings.theme).toBe('dark')
      expect(store.settings.language).toBe('ar')
      expect(store.settings.autoRefresh).toBe(true)
      expect(store.settings.notifications.enabled).toBe(true)
    })
  })

  describe('Theme Management', () => {
    it('should toggle theme correctly', () => {
      const store = useSettingsStore()
      
      expect(store.theme).toBe('dark')
      
      store.toggleTheme()
      expect(store.theme).toBe('light')
      
      store.toggleTheme()
      expect(store.theme).toBe('dark')
    })

    it('should set theme correctly', () => {
      const store = useSettingsStore()
      
      store.setTheme('light')
      expect(store.theme).toBe('light')
      
      store.setTheme('dark')
      expect(store.theme).toBe('dark')
    })
  })

  describe('Settings Update', () => {
    it('should update nested settings', () => {
      const store = useSettingsStore()
      
      store.updateSetting('notifications.enabled', false)
      expect(store.settings.notifications.enabled).toBe(false)
      
      store.updateSetting('notifications.sound', false)
      expect(store.settings.notifications.sound).toBe(false)
    })

    it('should update top-level settings', () => {
      const store = useSettingsStore()
      
      store.updateSetting('autoRefresh', false)
      expect(store.settings.autoRefresh).toBe(false)
    })
  })

  describe('Reset', () => {
    it('should reset to defaults', () => {
      const store = useSettingsStore()
      
      // Change some settings
      store.updateSetting('theme', 'light')
      store.updateSetting('autoRefresh', false)
      store.updateSetting('notifications.enabled', false)
      
      // Reset
      store.resetToDefaults()
      
      expect(store.settings.theme).toBe('dark')
      expect(store.settings.autoRefresh).toBe(true)
      expect(store.settings.notifications.enabled).toBe(true)
    })
  })

  describe('Persistence', () => {
    it('should save settings to localStorage', () => {
      const store = useSettingsStore()
      
      store.updateSetting('theme', 'light')
      
      const saved = JSON.parse(localStorage.getItem('security-dashboard-settings'))
      expect(saved.theme).toBe('light')
    })
  })
})

