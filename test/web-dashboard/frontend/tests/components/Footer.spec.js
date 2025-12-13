/**
 * Footer Component Tests
 * 
 * Following GLOBAL_PROFESSIONAL_CORE_PROMPT guidelines:
 * - Phase 4: Testing (RORLOC Methodology)
 * - 80% minimum code coverage required
 * 
 * @fileoverview Tests for Footer.vue component
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import Footer from '@/components/Footer.vue'

describe('Footer.vue', () => {
  let wrapper

  // Mock fetch for backend health check
  beforeEach(() => {
    vi.useFakeTimers()
    global.fetch = vi.fn(() => 
      Promise.resolve({ ok: true })
    )
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    if (wrapper) {
      wrapper.unmount()
    }
  })

  // ============================================================================
  // PHASE 4: LOCATE - UNIT TESTS
  // ============================================================================

  describe('Component Rendering', () => {
    it('renders the component correctly', () => {
      wrapper = mount(Footer, {
        props: {
          testCount: 58,
          reportCount: 10,
          vulnerabilityCount: 5
        }
      })
      
      expect(wrapper.exists()).toBe(true)
      expect(wrapper.find('.dashboard-footer').exists()).toBe(true)
    })

    it('displays the correct version badge', () => {
      wrapper = mount(Footer)
      
      const versionBadge = wrapper.find('.version-badge')
      expect(versionBadge.exists()).toBe(true)
      expect(versionBadge.text()).toBe('v2.0.0')
    })

    it('displays test statistics correctly', () => {
      wrapper = mount(Footer, {
        props: {
          testCount: 100,
          reportCount: 25,
          vulnerabilityCount: 12
        }
      })
      
      const stats = wrapper.findAll('.stat-value')
      expect(stats[0].text()).toBe('100')
      expect(stats[1].text()).toBe('25')
      expect(stats[2].text()).toBe('12')
    })

    it('uses default props when not provided', () => {
      wrapper = mount(Footer)
      
      const stats = wrapper.findAll('.stat-value')
      expect(stats[0].text()).toBe('58') // default testCount
      expect(stats[1].text()).toBe('0')  // default reportCount
      expect(stats[2].text()).toBe('0')  // default vulnerabilityCount
    })

    it('displays the current year in copyright', () => {
      wrapper = mount(Footer)
      
      const copyright = wrapper.find('.footer-copyright')
      const currentYear = new Date().getFullYear()
      expect(copyright.text()).toContain(currentYear.toString())
    })
  })

  describe('Navigation Links', () => {
    it('emits navigate event when clicking test links', async () => {
      wrapper = mount(Footer)
      
      const testLinks = wrapper.findAll('.footer-links a')
      expect(testLinks.length).toBeGreaterThan(0)
      
      // Click first link (tests)
      await testLinks[0].trigger('click')
      
      expect(wrapper.emitted('navigate')).toBeTruthy()
      expect(wrapper.emitted('navigate')[0]).toEqual(['tests'])
    })

    it('has all required navigation sections', () => {
      wrapper = mount(Footer)
      
      const sections = wrapper.findAll('.footer-section h5')
      expect(sections.length).toBe(4)
      
      const sectionTexts = sections.map(s => s.text())
      expect(sectionTexts).toContain('🧪 الاختبارات')
      expect(sectionTexts).toContain('📊 التقارير')
      expect(sectionTexts).toContain('🔧 الأدوات')
      expect(sectionTexts).toContain('📚 المساعدة')
    })

    it('has external links with correct attributes', () => {
      wrapper = mount(Footer)
      
      const externalLinks = wrapper.findAll('a[target="_blank"]')
      expect(externalLinks.length).toBeGreaterThan(0)
      
      externalLinks.forEach(link => {
        expect(link.attributes('rel')).toBe('noopener')
      })
    })
  })

  describe('Backend Status', () => {
    it('shows online status when backend is available', async () => {
      global.fetch = vi.fn(() => Promise.resolve({ ok: true }))
      
      wrapper = mount(Footer)
      
      // Wait for mounted lifecycle
      await vi.runAllTimersAsync()
      await wrapper.vm.$nextTick()
      
      const statusBadge = wrapper.find('.status-badge')
      expect(statusBadge.classes()).toContain('online')
      expect(statusBadge.text()).toContain('متصل')
    })

    it('shows offline status when backend is unavailable', async () => {
      global.fetch = vi.fn(() => Promise.reject(new Error('Network error')))
      
      wrapper = mount(Footer)
      
      await vi.runAllTimersAsync()
      await wrapper.vm.$nextTick()
      
      const statusBadge = wrapper.find('.status-badge')
      expect(statusBadge.classes()).not.toContain('online')
      expect(statusBadge.text()).toContain('غير متصل')
    })
  })

  describe('Modals', () => {
    it('shows keyboard shortcuts modal when link is clicked', async () => {
      wrapper = mount(Footer)
      
      // Find and click the shortcuts link
      const shortcutsLink = wrapper.findAll('.footer-links a').find(
        link => link.text().includes('اختصارات')
      )
      
      expect(shortcutsLink).toBeDefined()
      await shortcutsLink.trigger('click')
      await wrapper.vm.$nextTick()
      
      expect(wrapper.find('.shortcuts-modal').exists()).toBe(true)
    })

    it('shows about modal when link is clicked', async () => {
      wrapper = mount(Footer)
      
      // Find and click the about link
      const aboutLink = wrapper.findAll('.footer-links a').find(
        link => link.text().includes('حول')
      )
      
      expect(aboutLink).toBeDefined()
      await aboutLink.trigger('click')
      await wrapper.vm.$nextTick()
      
      expect(wrapper.find('.about-modal').exists()).toBe(true)
    })

    it('closes modal when close button is clicked', async () => {
      wrapper = mount(Footer)
      
      // Open shortcuts modal
      const shortcutsLink = wrapper.findAll('.footer-links a').find(
        link => link.text().includes('اختصارات')
      )
      await shortcutsLink.trigger('click')
      await wrapper.vm.$nextTick()
      
      expect(wrapper.find('.shortcuts-modal').exists()).toBe(true)
      
      // Click close button
      await wrapper.find('.shortcuts-modal .btn-primary').trigger('click')
      await wrapper.vm.$nextTick()
      
      expect(wrapper.find('.shortcuts-modal').exists()).toBe(false)
    })

    it('closes modal when clicking overlay', async () => {
      wrapper = mount(Footer)
      
      // Open about modal
      const aboutLink = wrapper.findAll('.footer-links a').find(
        link => link.text().includes('حول')
      )
      await aboutLink.trigger('click')
      await wrapper.vm.$nextTick()
      
      // Click overlay
      await wrapper.find('.modal-overlay').trigger('click')
      await wrapper.vm.$nextTick()
      
      expect(wrapper.find('.about-modal').exists()).toBe(false)
    })
  })

  describe('Keyboard Shortcuts', () => {
    it('opens shortcuts modal when ? key is pressed', async () => {
      wrapper = mount(Footer)
      
      // Simulate keydown event
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '?' }))
      await wrapper.vm.$nextTick()
      
      expect(wrapper.find('.shortcuts-modal').exists()).toBe(true)
    })

    it('closes modal when Escape key is pressed', async () => {
      wrapper = mount(Footer)
      
      // Open modal first
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '?' }))
      await wrapper.vm.$nextTick()
      
      expect(wrapper.find('.shortcuts-modal').exists()).toBe(true)
      
      // Press Escape
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      await wrapper.vm.$nextTick()
      
      expect(wrapper.find('.shortcuts-modal').exists()).toBe(false)
    })
  })

  describe('Responsive Design', () => {
    it('has responsive CSS classes', () => {
      wrapper = mount(Footer)
      
      const footer = wrapper.find('.dashboard-footer')
      expect(footer.exists()).toBe(true)
      
      const footerContent = wrapper.find('.footer-content')
      expect(footerContent.exists()).toBe(true)
      
      const footerBottom = wrapper.find('.footer-bottom')
      expect(footerBottom.exists()).toBe(true)
    })
  })

  describe('Accessibility', () => {
    it('social links have title attributes', () => {
      wrapper = mount(Footer)
      
      const socialLinks = wrapper.findAll('.social-link')
      socialLinks.forEach(link => {
        expect(link.attributes('title')).toBeDefined()
      })
    })

    it('displays warning disclaimer', () => {
      wrapper = mount(Footer)
      
      const disclaimer = wrapper.find('.footer-disclaimer')
      expect(disclaimer.exists()).toBe(true)
      expect(disclaimer.text()).toContain('تحذير')
    })
  })
})

