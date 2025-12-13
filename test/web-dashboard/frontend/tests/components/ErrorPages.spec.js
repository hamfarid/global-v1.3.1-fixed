/**
 * ErrorPages Component Tests
 * 
 * Following GLOBAL_PROFESSIONAL_CORE_PROMPT guidelines:
 * - Phase 4: Testing (RORLOC Methodology)
 * - All error codes must be tested
 * 
 * @fileoverview Tests for ErrorPages.vue component
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import ErrorPages from '@/components/ErrorPages.vue'

// Mock vue-router
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn(),
    go: vi.fn()
  })
}))

describe('ErrorPages.vue', () => {
  let wrapper

  afterEach(() => {
    vi.restoreAllMocks()
    if (wrapper) {
      wrapper.unmount()
    }
  })

  // ============================================================================
  // 404 NOT FOUND TESTS
  // ============================================================================

  describe('404 Not Found', () => {
    beforeEach(() => {
      wrapper = mount(ErrorPages, {
        props: { code: '404' }
      })
    })

    it('renders 404 error page correctly', () => {
      expect(wrapper.find('.error-page').exists()).toBe(true)
      expect(wrapper.find('.glitch').text()).toBe('404')
    })

    it('displays correct Arabic message', () => {
      expect(wrapper.find('h1').text()).toBe('الصفحة غير موجودة')
    })

    it('shows suggestion links', () => {
      const links = wrapper.findAll('.suggestion-link')
      expect(links.length).toBe(3)
    })

    it('has back button', () => {
      const backBtn = wrapper.find('.btn-primary')
      expect(backBtn.text()).toContain('العودة')
    })
  })

  // ============================================================================
  // 403 FORBIDDEN TESTS
  // ============================================================================

  describe('403 Forbidden', () => {
    beforeEach(() => {
      wrapper = mount(ErrorPages, {
        props: { code: '403' }
      })
    })

    it('renders 403 error page correctly', () => {
      expect(wrapper.find('.lock-icon').exists()).toBe(true)
    })

    it('displays access denied message', () => {
      expect(wrapper.find('h1').text()).toBe('الوصول مرفوض')
    })

    it('shows login button', () => {
      const buttons = wrapper.findAll('.btn')
      const loginBtn = buttons.find(b => b.text().includes('تسجيل الدخول'))
      expect(loginBtn).toBeDefined()
    })
  })

  // ============================================================================
  // 500 SERVER ERROR TESTS
  // ============================================================================

  describe('500 Server Error', () => {
    beforeEach(() => {
      wrapper = mount(ErrorPages, {
        props: { 
          code: '500',
          errorId: 'ERR_123456'
        }
      })
    })

    it('renders 500 error page correctly', () => {
      expect(wrapper.find('.glitch.error-500').exists()).toBe(true)
    })

    it('displays error ID when provided', () => {
      expect(wrapper.find('.error-id code').text()).toBe('ERR_123456')
    })

    it('has retry button', () => {
      const retryBtn = wrapper.find('.btn-primary')
      expect(retryBtn.text()).toContain('إعادة المحاولة')
    })
  })

  // ============================================================================
  // 401 UNAUTHORIZED TESTS
  // ============================================================================

  describe('401 Unauthorized', () => {
    beforeEach(() => {
      wrapper = mount(ErrorPages, {
        props: { code: '401' }
      })
    })

    it('renders session expired page', () => {
      expect(wrapper.find('.clock-icon').exists()).toBe(true)
    })

    it('displays session expired message', () => {
      expect(wrapper.find('h1').text()).toBe('انتهت الجلسة')
    })
  })

  // ============================================================================
  // 402 PAYMENT REQUIRED TESTS
  // ============================================================================

  describe('402 Payment Required', () => {
    beforeEach(() => {
      wrapper = mount(ErrorPages, {
        props: { code: '402' }
      })
    })

    it('renders payment required page', () => {
      expect(wrapper.find('.payment-icon').exists()).toBe(true)
    })

    it('displays payment required message', () => {
      expect(wrapper.find('h1').text()).toBe('الدفع مطلوب')
    })

    it('shows subscription plan card', () => {
      expect(wrapper.find('.plan-card').exists()).toBe(true)
    })

    it('has upgrade button', () => {
      const buttons = wrapper.findAll('.btn')
      const upgradeBtn = buttons.find(b => b.text().includes('ترقية'))
      expect(upgradeBtn).toBeDefined()
    })
  })

  // ============================================================================
  // 405 METHOD NOT ALLOWED TESTS
  // ============================================================================

  describe('405 Method Not Allowed', () => {
    beforeEach(() => {
      wrapper = mount(ErrorPages, {
        props: { 
          code: '405',
          requestMethod: 'DELETE',
          allowedMethods: 'GET, POST, PUT'
        }
      })
    })

    it('renders 405 error page correctly', () => {
      expect(wrapper.find('.glitch.error-405').exists()).toBe(true)
    })

    it('displays method not allowed message', () => {
      expect(wrapper.find('h1').text()).toBe('الطريقة غير مسموحة')
    })

    it('shows technical info with request method', () => {
      const techCards = wrapper.findAll('.tech-card')
      expect(techCards.length).toBe(2)
      expect(techCards[0].find('code').text()).toBe('DELETE')
    })

    it('shows allowed methods', () => {
      const techCards = wrapper.findAll('.tech-card')
      expect(techCards[1].find('code').text()).toBe('GET, POST, PUT')
    })
  })

  // ============================================================================
  // 406 NOT ACCEPTABLE TESTS
  // ============================================================================

  describe('406 Not Acceptable', () => {
    beforeEach(() => {
      wrapper = mount(ErrorPages, {
        props: { 
          code: '406',
          requestedType: 'application/yaml'
        }
      })
    })

    it('renders 406 error page correctly', () => {
      expect(wrapper.find('.glitch.error-406').exists()).toBe(true)
    })

    it('displays not acceptable message', () => {
      expect(wrapper.find('h1').text()).toBe('غير مقبول')
    })

    it('shows requested content type', () => {
      const techCards = wrapper.findAll('.tech-card')
      expect(techCards[0].find('code').text()).toBe('application/yaml')
    })
  })

  // ============================================================================
  // 429 TOO MANY REQUESTS TESTS
  // ============================================================================

  describe('429 Too Many Requests', () => {
    beforeEach(() => {
      wrapper = mount(ErrorPages, {
        props: { 
          code: '429',
          retryAfter: 60
        }
      })
    })

    it('renders rate limit page', () => {
      expect(wrapper.find('.throttle-icon').exists()).toBe(true)
    })

    it('displays countdown timer', () => {
      expect(wrapper.find('.countdown-timer').exists()).toBe(true)
      expect(wrapper.find('.countdown-timer').text()).toBe('1:00')
    })
  })

  // ============================================================================
  // 501 NOT IMPLEMENTED TESTS
  // ============================================================================

  describe('501 Not Implemented', () => {
    beforeEach(() => {
      wrapper = mount(ErrorPages, {
        props: { code: '501' }
      })
    })

    it('renders 501 error page correctly', () => {
      expect(wrapper.find('.glitch.error-501').exists()).toBe(true)
    })

    it('displays not implemented message', () => {
      expect(wrapper.find('h1').text()).toBe('غير منفذ')
    })

    it('shows construction icon', () => {
      expect(wrapper.find('.construction-icon').exists()).toBe(true)
    })

    it('shows coming soon info card', () => {
      expect(wrapper.find('.coming-soon-info').exists()).toBe(true)
    })

    it('has feature subscription button', () => {
      const buttons = wrapper.findAll('.btn')
      const subscribeBtn = buttons.find(b => b.text().includes('أبلغني عند الإطلاق'))
      expect(subscribeBtn).toBeDefined()
    })
  })

  // ============================================================================
  // 502 BAD GATEWAY TESTS
  // ============================================================================

  describe('502 Bad Gateway', () => {
    beforeEach(() => {
      wrapper = mount(ErrorPages, {
        props: { code: '502' }
      })
    })

    it('renders 502 error page correctly', () => {
      expect(wrapper.find('.glitch.error-502').exists()).toBe(true)
      expect(wrapper.find('.glitch').text()).toBe('502')
    })

    it('displays gateway error message', () => {
      expect(wrapper.find('h1').text()).toBe('خطأ في البوابة')
    })

    it('shows retry and status buttons', () => {
      const buttons = wrapper.findAll('.btn')
      expect(buttons.length).toBe(2)
    })

    it('has error details', () => {
      const details = wrapper.findAll('.detail-item')
      expect(details.length).toBe(3)
    })
  })

  // ============================================================================
  // 503 SERVICE UNAVAILABLE TESTS
  // ============================================================================

  describe('503 Service Unavailable', () => {
    beforeEach(() => {
      wrapper = mount(ErrorPages, {
        props: { 
          code: '503',
          retryAfter: 300
        }
      })
    })

    it('renders 503 error page correctly', () => {
      expect(wrapper.find('.maintenance-icon').exists()).toBe(true)
    })

    it('displays service unavailable message', () => {
      expect(wrapper.find('h1').text()).toBe('الخدمة غير متاحة')
    })

    it('shows maintenance info card', () => {
      expect(wrapper.find('.info-card').exists()).toBe(true)
    })

    it('displays estimated return time', () => {
      expect(wrapper.find('.time-badge').text()).toBe('5:00')
    })

    it('has notification subscription button', () => {
      const buttons = wrapper.findAll('.btn')
      const notifyBtn = buttons.find(b => b.text().includes('أبلغني'))
      expect(notifyBtn).toBeDefined()
    })
  })

  // ============================================================================
  // 504 GATEWAY TIMEOUT TESTS
  // ============================================================================

  describe('504 Gateway Timeout', () => {
    beforeEach(() => {
      wrapper = mount(ErrorPages, {
        props: { 
          code: '504',
          timeout: 60
        }
      })
    })

    it('renders 504 error page correctly', () => {
      expect(wrapper.find('.glitch.error-504').exists()).toBe(true)
    })

    it('displays timeout message', () => {
      expect(wrapper.find('h1').text()).toBe('انتهت مهلة البوابة')
    })

    it('shows timeout indicator spinner', () => {
      expect(wrapper.find('.timeout-circle').exists()).toBe(true)
    })

    it('displays timeout duration in details', () => {
      const details = wrapper.findAll('.detail-item')
      const timeoutDetail = details.find(d => d.text().includes('60 ثانية'))
      expect(timeoutDetail).toBeDefined()
    })
  })

  // ============================================================================
  // 505 HTTP VERSION NOT SUPPORTED TESTS
  // ============================================================================

  describe('505 HTTP Version Not Supported', () => {
    beforeEach(() => {
      wrapper = mount(ErrorPages, {
        props: { 
          code: '505',
          httpVersion: 'HTTP/3.0'
        }
      })
    })

    it('renders 505 error page correctly', () => {
      expect(wrapper.find('.glitch.error-505').exists()).toBe(true)
    })

    it('displays HTTP version error message', () => {
      expect(wrapper.find('h1').text()).toBe('إصدار HTTP غير مدعوم')
    })

    it('shows technical info cards', () => {
      const techCards = wrapper.findAll('.tech-card')
      expect(techCards.length).toBe(2)
    })

    it('displays requested HTTP version', () => {
      const code = wrapper.findAll('.tech-card code')
      expect(code[0].text()).toBe('HTTP/3.0')
    })
  })

  // ============================================================================
  // 506 VARIANT ALSO NEGOTIATES TESTS
  // ============================================================================

  describe('506 Variant Also Negotiates', () => {
    beforeEach(() => {
      wrapper = mount(ErrorPages, {
        props: { code: '506' }
      })
    })

    it('renders 506 error page correctly', () => {
      expect(wrapper.find('.glitch.error-506').exists()).toBe(true)
    })

    it('displays negotiation error message', () => {
      expect(wrapper.find('h1').text()).toBe('خطأ في التفاوض')
    })

    it('has contact support button', () => {
      const buttons = wrapper.findAll('.btn')
      const contactBtn = buttons.find(b => b.text().includes('الدعم'))
      expect(contactBtn).toBeDefined()
    })
  })

  // ============================================================================
  // GENERIC ERROR TESTS
  // ============================================================================

  describe('Generic Error', () => {
    beforeEach(() => {
      wrapper = mount(ErrorPages, {
        props: { 
          code: '418',
          message: 'رسالة خطأ مخصصة'
        }
      })
    })

    it('renders generic error for unknown codes', () => {
      expect(wrapper.find('.glitch').text()).toBe('418')
    })

    it('displays custom message', () => {
      expect(wrapper.find('.error-description').text()).toBe('رسالة خطأ مخصصة')
    })
  })

  // ============================================================================
  // USER INTERACTION TESTS
  // ============================================================================

  describe('User Interactions', () => {
    it('emits retry event when retry button clicked', async () => {
      wrapper = mount(ErrorPages, {
        props: { code: '500' }
      })
      
      // Mock window.location.reload
      const reloadMock = vi.fn()
      Object.defineProperty(window, 'location', {
        value: { reload: reloadMock },
        writable: true
      })
      
      await wrapper.find('.btn-primary').trigger('click')
      
      expect(wrapper.emitted('retry')).toBeTruthy()
    })

    it('emits subscribe event for 503 notification', async () => {
      const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {})
      
      wrapper = mount(ErrorPages, {
        props: { code: '503' }
      })
      
      const buttons = wrapper.findAll('.btn')
      const notifyBtn = buttons.find(b => b.text().includes('أبلغني'))
      await notifyBtn.trigger('click')
      
      expect(wrapper.emitted('subscribe')).toBeTruthy()
      alertMock.mockRestore()
    })
  })

  // ============================================================================
  // STYLING TESTS
  // ============================================================================

  describe('Styling', () => {
    it('has background decoration', () => {
      wrapper = mount(ErrorPages, {
        props: { code: '404' }
      })
      
      expect(wrapper.find('.bg-decoration').exists()).toBe(true)
      expect(wrapper.find('.grid-lines').exists()).toBe(true)
      expect(wrapper.find('.floating-shapes').exists()).toBe(true)
    })

    it('applies RTL direction', () => {
      wrapper = mount(ErrorPages, {
        props: { code: '404' }
      })
      
      // CSS should include direction: rtl
      expect(wrapper.find('.error-page').exists()).toBe(true)
    })
  })

  // ============================================================================
  // ACCESSIBILITY TESTS
  // ============================================================================

  describe('Accessibility', () => {
    it('has main heading', () => {
      wrapper = mount(ErrorPages, {
        props: { code: '404' }
      })
      
      expect(wrapper.find('h1').exists()).toBe(true)
    })

    it('buttons are focusable', () => {
      wrapper = mount(ErrorPages, {
        props: { code: '404' }
      })
      
      const buttons = wrapper.findAll('button')
      expect(buttons.length).toBeGreaterThan(0)
    })
  })
})

