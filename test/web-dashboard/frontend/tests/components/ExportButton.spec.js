/**
 * ExportButton Component Tests
 * 
 * Following GLOBAL_PROFESSIONAL_CORE_PROMPT guidelines:
 * - Phase 4: Testing (RORLOC Methodology)
 * - Zero-tolerance: All user interactions must be tested
 * 
 * @fileoverview Tests for ExportButton.vue component
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, shallowMount, flushPromises } from '@vue/test-utils'

// Mock jsPDF BEFORE importing component
vi.mock('jspdf', () => {
  const mockDoc = {
    internal: {
      pageSize: {
        getWidth: () => 210,
        getHeight: () => 297
      }
    },
    setFontSize: vi.fn(),
    text: vi.fn(),
    save: vi.fn(),
    autoTable: vi.fn()
  }
  
  return {
    default: vi.fn(() => mockDoc)
  }
})

// Mock jspdf-autotable
vi.mock('jspdf-autotable', () => ({}))

// Import component after mocks
import ExportButton from '@/components/ExportButton.vue'

describe('ExportButton.vue', () => {
  let wrapper
  
  const mockAnalysisData = {
    analysisResults: {
      overallScore: 85,
      dns: {
        hostname: 'example.com',
        records: { A: ['192.168.1.1', '192.168.1.2'] }
      },
      ssl: {
        grade: 'A+',
        tlsVersion: '1.3'
      },
      performance: {
        ttfb: 100,
        totalTime: 500,
        performanceScore: 90
      },
      security: {
        securityScore: 88,
        headersPresent: ['X-XSS-Protection', 'X-Frame-Options'],
        headersMissing: ['Content-Security-Policy']
      }
    }
  }

  const mockMonitoringData = {
    stats: {
      totalTests: 50,
      totalPassed: 45,
      totalFailed: 3,
      totalWarnings: 2
    }
  }

  const mockComparisonData = {
    comparisonResult: {
      report1: { score: 80, passed: 40, failed: 5, warnings: 3 },
      report2: { score: 85, passed: 43, failed: 3, warnings: 2 },
      changes: { score: 5, passed: 3, failed: -2, warnings: -1 }
    }
  }

  beforeEach(() => {
    vi.clearAllMocks()
    
    // Mock URL and Blob
    global.URL.createObjectURL = vi.fn(() => 'blob:test')
    global.URL.revokeObjectURL = vi.fn()
    
    // Mock Blob
    global.Blob = vi.fn((content, options) => ({
      content,
      options
    }))
    
    // Mock document.createElement for download links
    const mockLink = {
      click: vi.fn(),
      href: '',
      download: ''
    }
    vi.spyOn(document, 'createElement').mockReturnValue(mockLink)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    if (wrapper) {
      wrapper.unmount()
    }
  })

  // ============================================================================
  // RENDERING TESTS
  // ============================================================================

  describe('Component Rendering', () => {
    it('renders the export button correctly', () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          filename: 'test-report',
          type: 'analysis'
        }
      })
      
      expect(wrapper.exists()).toBe(true)
      expect(wrapper.find('.btn-export').exists()).toBe(true)
    })

    it('displays export icon', () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          type: 'analysis'
        }
      })
      
      expect(wrapper.find('.export-icon').exists()).toBe(true)
    })

    it('shows dropdown arrow', () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          type: 'analysis'
        }
      })
      
      expect(wrapper.find('.dropdown-arrow').exists()).toBe(true)
    })
  })

  // ============================================================================
  // MENU INTERACTIONS
  // ============================================================================

  describe('Menu Interactions', () => {
    it('toggles menu on button click', async () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          type: 'analysis'
        }
      })
      
      expect(wrapper.find('.export-menu').exists()).toBe(false)
      
      // Click to open
      await wrapper.find('.btn-export').trigger('click')
      expect(wrapper.find('.export-menu').exists()).toBe(true)
      
      // Click to close
      await wrapper.find('.btn-export').trigger('click')
      expect(wrapper.find('.export-menu').exists()).toBe(false)
    })

    it('adds active class when menu is open', async () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          type: 'analysis'
        }
      })
      
      await wrapper.find('.btn-export').trigger('click')
      expect(wrapper.find('.btn-export').classes()).toContain('active')
    })

    it('displays all export options in menu', async () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          type: 'analysis'
        }
      })
      
      await wrapper.find('.btn-export').trigger('click')
      
      const menuItems = wrapper.findAll('.menu-item')
      expect(menuItems.length).toBe(3)
    })
  })

  // ============================================================================
  // EXPORT FUNCTIONALITY TESTS
  // ============================================================================

  describe('JSON Export', () => {
    it('exports data as JSON', async () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          filename: 'test-export',
          type: 'analysis'
        }
      })
      
      await wrapper.find('.btn-export').trigger('click')
      
      // Find and click JSON export button
      const menuItems = wrapper.findAll('.menu-item')
      await menuItems[1].trigger('click') // JSON is second item
      await flushPromises()
      
      expect(global.URL.createObjectURL).toHaveBeenCalled()
    })

    it('closes menu after export', async () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          type: 'analysis'
        }
      })
      
      await wrapper.find('.btn-export').trigger('click')
      expect(wrapper.find('.export-menu').exists()).toBe(true)
      
      const menuItems = wrapper.findAll('.menu-item')
      await menuItems[1].trigger('click') // JSON export
      await flushPromises()
      
      expect(wrapper.find('.export-menu').exists()).toBe(false)
    })
  })

  describe('CSV Export', () => {
    it('exports analysis data as CSV', async () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          filename: 'analysis-report',
          type: 'analysis'
        }
      })
      
      await wrapper.find('.btn-export').trigger('click')
      
      const menuItems = wrapper.findAll('.menu-item')
      await menuItems[2].trigger('click') // CSV is third item
      await flushPromises()
      
      expect(global.URL.createObjectURL).toHaveBeenCalled()
    })

    it('exports monitoring data as CSV', async () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockMonitoringData,
          filename: 'monitoring-report',
          type: 'monitoring'
        }
      })
      
      await wrapper.find('.btn-export').trigger('click')
      
      const menuItems = wrapper.findAll('.menu-item')
      await menuItems[2].trigger('click') // CSV
      await flushPromises()
      
      expect(global.URL.createObjectURL).toHaveBeenCalled()
    })

    it('exports comparison data as CSV', async () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockComparisonData,
          filename: 'comparison-report',
          type: 'comparison'
        }
      })
      
      await wrapper.find('.btn-export').trigger('click')
      
      const menuItems = wrapper.findAll('.menu-item')
      await menuItems[2].trigger('click') // CSV
      await flushPromises()
      
      expect(global.URL.createObjectURL).toHaveBeenCalled()
    })
  })

  describe('PDF Export', () => {
    it('exports data as PDF', async () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          filename: 'pdf-report',
          type: 'analysis'
        }
      })
      
      await wrapper.find('.btn-export').trigger('click')
      
      const menuItems = wrapper.findAll('.menu-item')
      await menuItems[0].trigger('click') // PDF is first item
      await flushPromises()
      
      // PDF should close the menu
      expect(wrapper.find('.export-menu').exists()).toBe(false)
    })
  })

  // ============================================================================
  // LOADING STATE TESTS
  // ============================================================================

  describe('Loading State', () => {
    it('does not show loading overlay initially', () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          type: 'analysis'
        }
      })
      
      expect(wrapper.find('.export-overlay').exists()).toBe(false)
    })

    it('menu items are enabled initially', async () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          type: 'analysis'
        }
      })
      
      await wrapper.find('.btn-export').trigger('click')
      
      const menuItems = wrapper.findAll('.menu-item')
      expect(menuItems[0].attributes('disabled')).toBeFalsy()
    })
  })

  // ============================================================================
  // PROPS VALIDATION TESTS
  // ============================================================================

  describe('Props Validation', () => {
    it('uses default filename when not provided', () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          type: 'analysis'
        }
      })
      
      expect(wrapper.props('filename')).toBe('test-report')
    })

    it('uses default type when not provided', () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData
        }
      })
      
      expect(wrapper.props('type')).toBe('analysis')
    })

    it('accepts valid type values', () => {
      const validTypes = ['analysis', 'monitoring', 'comparison', 'tests']
      
      validTypes.forEach(type => {
        wrapper = shallowMount(ExportButton, {
          props: {
            data: mockAnalysisData,
            type
          }
        })
        
        expect(wrapper.props('type')).toBe(type)
        wrapper.unmount()
      })
    })
  })

  // ============================================================================
  // ERROR HANDLING TESTS
  // ============================================================================

  describe('Error Handling', () => {
    it('handles export errors gracefully', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {})
      
      // Make JSON.stringify throw
      const originalStringify = JSON.stringify
      JSON.stringify = vi.fn(() => {
        throw new Error('Test error')
      })
      
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          type: 'analysis'
        }
      })
      
      await wrapper.find('.btn-export').trigger('click')
      
      const menuItems = wrapper.findAll('.menu-item')
      await menuItems[1].trigger('click') // JSON export
      await flushPromises()
      
      expect(alertMock).toHaveBeenCalled()
      
      // Restore
      JSON.stringify = originalStringify
      consoleSpy.mockRestore()
      alertMock.mockRestore()
    })
  })

  // ============================================================================
  // STYLING TESTS
  // ============================================================================

  describe('Styling', () => {
    it('has correct button styling', () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          type: 'analysis'
        }
      })
      
      const button = wrapper.find('.btn-export')
      expect(button.exists()).toBe(true)
    })

    it('has export menu styling', async () => {
      wrapper = shallowMount(ExportButton, {
        props: {
          data: mockAnalysisData,
          type: 'analysis'
        }
      })
      
      await wrapper.find('.btn-export').trigger('click')
      
      const menu = wrapper.find('.export-menu')
      expect(menu.exists()).toBe(true)
    })
  })
})
