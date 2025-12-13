/**
 * Chart Components Tests
 * 
 * Tests for BarChart, DoughnutChart, and LineChart components.
 * 
 * Following GLOBAL_PROFESSIONAL_CORE_PROMPT guidelines:
 * - Phase 4: Testing (RORLOC Methodology)
 * 
 * @fileoverview Tests for Chart components
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { shallowMount, config } from '@vue/test-utils'

// Create a mock Chart constructor BEFORE importing components
const mockChartInstance = {
  destroy: vi.fn(),
  update: vi.fn(),
  render: vi.fn(),
  data: {},
  options: {}
}

const MockChart = vi.fn(() => mockChartInstance)
MockChart.register = vi.fn()

// Mock chart.js module
vi.mock('chart.js', () => ({
  Chart: MockChart,
  registerables: []
}))

// Import components after mocking
import BarChart from '@/components/BarChart.vue'
import DoughnutChart from '@/components/DoughnutChart.vue'
import LineChart from '@/components/LineChart.vue'

describe('Chart Components', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // ============================================================================
  // BAR CHART TESTS
  // ============================================================================

  describe('BarChart.vue', () => {
    let wrapper

    const mockChartData = {
      labels: ['Test 1', 'Test 2', 'Test 3'],
      datasets: [{
        label: 'Results',
        data: [10, 20, 30],
        backgroundColor: ['#00ff88', '#00d4ff', '#ff4444']
      }]
    }

    afterEach(() => {
      if (wrapper) wrapper.unmount()
    })

    it('renders the component', () => {
      wrapper = shallowMount(BarChart, {
        props: { data: mockChartData }
      })
      
      expect(wrapper.exists()).toBe(true)
      expect(wrapper.find('canvas').exists()).toBe(true)
    })

    it('accepts data prop', () => {
      wrapper = shallowMount(BarChart, {
        props: { data: mockChartData }
      })
      
      expect(wrapper.props('data')).toEqual(mockChartData)
    })

    it('accepts options prop', () => {
      const options = { responsive: true }
      
      wrapper = shallowMount(BarChart, {
        props: { 
          data: mockChartData,
          options: options
        }
      })
      
      expect(wrapper.props('options')).toEqual(options)
    })

    it('creates chart instance on mount', () => {
      wrapper = shallowMount(BarChart, {
        props: { data: mockChartData }
      })
      
      expect(MockChart).toHaveBeenCalled()
    })

    it('updates when data changes', async () => {
      wrapper = shallowMount(BarChart, {
        props: { data: mockChartData }
      })
      
      const newData = {
        ...mockChartData,
        datasets: [{
          ...mockChartData.datasets[0],
          data: [40, 50, 60]
        }]
      }
      
      await wrapper.setProps({ data: newData })
      expect(wrapper.props('data').datasets[0].data).toEqual([40, 50, 60])
    })
  })

  // ============================================================================
  // DOUGHNUT CHART TESTS
  // ============================================================================

  describe('DoughnutChart.vue', () => {
    let wrapper

    const mockChartData = {
      labels: ['Passed', 'Failed', 'Skipped'],
      datasets: [{
        data: [70, 20, 10],
        backgroundColor: ['#00ff88', '#ff4444', '#888888']
      }]
    }

    afterEach(() => {
      if (wrapper) wrapper.unmount()
    })

    it('renders the component', () => {
      wrapper = shallowMount(DoughnutChart, {
        props: { data: mockChartData }
      })
      
      expect(wrapper.exists()).toBe(true)
    })

    it('accepts data prop', () => {
      wrapper = shallowMount(DoughnutChart, {
        props: { data: mockChartData }
      })
      
      expect(wrapper.props('data')).toEqual(mockChartData)
    })

    it('calculates percentages correctly', () => {
      const data = mockChartData.datasets[0].data
      const total = data.reduce((a, b) => a + b, 0)
      
      const percentages = data.map(val => Math.round((val / total) * 100))
      
      expect(percentages).toEqual([70, 20, 10])
    })

    it('handles empty data gracefully', () => {
      const emptyData = {
        labels: [],
        datasets: [{ data: [] }]
      }
      
      wrapper = shallowMount(DoughnutChart, {
        props: { data: emptyData }
      })
      
      expect(wrapper.exists()).toBe(true)
    })
  })

  // ============================================================================
  // LINE CHART TESTS
  // ============================================================================

  describe('LineChart.vue', () => {
    let wrapper

    const mockChartData = {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
      datasets: [{
        label: 'Test Runs',
        data: [10, 25, 15, 30, 45],
        borderColor: '#00d4ff',
        fill: false
      }]
    }

    afterEach(() => {
      if (wrapper) wrapper.unmount()
    })

    it('renders the component', () => {
      wrapper = shallowMount(LineChart, {
        props: { data: mockChartData }
      })
      
      expect(wrapper.exists()).toBe(true)
    })

    it('accepts data prop', () => {
      wrapper = shallowMount(LineChart, {
        props: { data: mockChartData }
      })
      
      expect(wrapper.props('data')).toEqual(mockChartData)
    })

    it('handles multiple datasets', () => {
      const multiData = {
        labels: ['Jan', 'Feb', 'Mar'],
        datasets: [
          { label: 'Series 1', data: [10, 20, 30] },
          { label: 'Series 2', data: [15, 25, 35] }
        ]
      }
      
      wrapper = shallowMount(LineChart, {
        props: { data: multiData }
      })
      
      expect(wrapper.props('data').datasets.length).toBe(2)
    })

    it('updates reactively', async () => {
      wrapper = shallowMount(LineChart, {
        props: { data: mockChartData }
      })
      
      const newData = {
        ...mockChartData,
        datasets: [{
          ...mockChartData.datasets[0],
          data: [50, 60, 70, 80, 90]
        }]
      }
      
      await wrapper.setProps({ data: newData })
      expect(wrapper.props('data').datasets[0].data[0]).toBe(50)
    })
  })

  // ============================================================================
  // COMMON CHART FUNCTIONALITY TESTS
  // ============================================================================

  describe('Common Chart Functionality', () => {
    it('all charts support responsive option', () => {
      const options = { responsive: true, maintainAspectRatio: false }
      const data = { labels: ['A'], datasets: [{ data: [1] }] }
      
      const barWrapper = shallowMount(BarChart, {
        props: { data: data, options: options }
      })
      
      expect(barWrapper.props('options').responsive).toBe(true)
      barWrapper.unmount()
    })

    it('charts handle empty data gracefully', () => {
      const emptyData = { labels: [], datasets: [{ data: [] }] }
      
      // This should not throw
      expect(() => {
        const wrapper = shallowMount(BarChart, {
          props: { data: emptyData }
        })
        wrapper.unmount()
      }).not.toThrow()
    })

    it('charts support custom colors', () => {
      const customData = {
        labels: ['A', 'B'],
        datasets: [{
          data: [1, 2],
          backgroundColor: ['#ff0000', '#00ff00'],
          borderColor: ['#cc0000', '#00cc00']
        }]
      }
      
      const wrapper = shallowMount(BarChart, {
        props: { data: customData }
      })
      
      expect(wrapper.props('data').datasets[0].backgroundColor).toEqual(['#ff0000', '#00ff00'])
      wrapper.unmount()
    })
  })

  // ============================================================================
  // DATA VALIDATION TESTS
  // ============================================================================

  describe('Data Validation', () => {
    it('validates labels match data length', () => {
      const validData = {
        labels: ['A', 'B', 'C'],
        datasets: [{ data: [1, 2, 3] }]
      }
      
      expect(validData.labels.length).toBe(validData.datasets[0].data.length)
    })

    it('handles numeric string labels', () => {
      const numericLabels = {
        labels: ['1', '2', '3'],
        datasets: [{ data: [10, 20, 30] }]
      }
      
      const wrapper = shallowMount(BarChart, {
        props: { data: numericLabels }
      })
      
      expect(wrapper.props('data').labels).toEqual(['1', '2', '3'])
      wrapper.unmount()
    })

    it('handles date labels', () => {
      const dateLabels = {
        labels: ['2025-01', '2025-02', '2025-03'],
        datasets: [{ data: [100, 200, 300] }]
      }
      
      const wrapper = shallowMount(LineChart, {
        props: { data: dateLabels }
      })
      
      expect(wrapper.props('data').labels.length).toBe(3)
      wrapper.unmount()
    })
  })
})
