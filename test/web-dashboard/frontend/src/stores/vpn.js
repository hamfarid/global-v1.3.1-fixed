import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'

export const useVpnStore = defineStore('vpn', () => {
  // State
  const connected = ref(false)
  const connecting = ref(false)
  const selectedType = ref('')
  const maskedIP = ref('')
  const location = ref('')
  const error = ref(null)

  // VPN Types
  const vpnTypes = [
    { value: 'tor', label: '🧅 Tor Network', description: 'شبكة Tor للتصفح المجهول' },
    { value: 'proxychains', label: '⛓️ Proxychains', description: 'سلسلة البروكسي' },
    { value: 'custom', label: '🔧 Custom Proxy', description: 'بروكسي مخصص' }
  ]

  // Getters
  const status = computed(() => {
    if (connecting.value) return 'connecting'
    if (connected.value) return 'connected'
    return 'disconnected'
  })

  const statusText = computed(() => {
    if (connecting.value) return 'جاري الاتصال...'
    if (connected.value) return 'متصل'
    return 'غير متصل'
  })

  // Actions
  async function connect(vpnType, config = {}) {
    if (!vpnType) {
      error.value = 'الرجاء اختيار نوع VPN'
      return false
    }

    connecting.value = true
    error.value = null

    try {
      const response = await api.post('/vpn/connect', { vpnType, config })

      if (response.data.success) {
        connected.value = true
        selectedType.value = vpnType
        maskedIP.value = response.data.data?.maskedIP || 'N/A'
        location.value = response.data.data?.location || 'Unknown'
        return true
      } else {
        error.value = response.data.error || 'فشل الاتصال'
        return false
      }
    } catch (err) {
      console.error('VPN connection failed:', err)
      error.value = err.message || 'فشل الاتصال بـ VPN'
      return false
    } finally {
      connecting.value = false
    }
  }

  async function disconnect() {
    connecting.value = true
    error.value = null

    try {
      await api.post('/vpn/disconnect')
      
      connected.value = false
      selectedType.value = ''
      maskedIP.value = ''
      location.value = ''
      return true
    } catch (err) {
      console.error('VPN disconnection failed:', err)
      error.value = err.message || 'فشل قطع الاتصال'
      return false
    } finally {
      connecting.value = false
    }
  }

  async function checkStatus() {
    try {
      const response = await api.get('/vpn/status')
      
      if (response.data.success) {
        const data = response.data.data
        connected.value = data.connected || false
        maskedIP.value = data.maskedIP || ''
        location.value = data.location || ''
      }
    } catch (err) {
      console.error('Failed to check VPN status:', err)
    }
  }

  function toggle() {
    if (connected.value) {
      return disconnect()
    } else {
      return connect(selectedType.value)
    }
  }

  return {
    // State
    connected,
    connecting,
    selectedType,
    maskedIP,
    location,
    error,
    vpnTypes,
    
    // Getters
    status,
    statusText,
    
    // Actions
    connect,
    disconnect,
    checkStatus,
    toggle
  }
})

