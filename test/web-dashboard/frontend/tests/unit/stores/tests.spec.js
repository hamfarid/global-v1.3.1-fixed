import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTestStore } from '@/stores/tests'

// Mock API
vi.mock('@/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn()
  }
}))

describe('Tests Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const store = useTestStore()
      
      expect(store.tests).toEqual([])
      expect(store.testResults).toEqual({})
      expect(store.loading).toBe(false)
      expect(store.error).toBe(null)
      expect(store.stats.totalTests).toBe(67)
    })
  })

  describe('Getters', () => {
    it('should calculate passed tests correctly', () => {
      const store = useTestStore()
      
      store.testResults = {
        test1: { status: 'passed' },
        test2: { status: 'passed' },
        test3: { status: 'failed' }
      }
      
      expect(store.passedTests).toBe(2)
    })

    it('should calculate failed tests correctly', () => {
      const store = useTestStore()
      
      store.testResults = {
        test1: { status: 'passed' },
        test2: { status: 'failed' },
        test3: { status: 'failed' }
      }
      
      expect(store.failedTests).toBe(2)
    })

    it('should group tests by category', () => {
      const store = useTestStore()
      
      store.tests = [
        { id: '1', name: 'Test 1', category: 'Security' },
        { id: '2', name: 'Test 2', category: 'Security' },
        { id: '3', name: 'Test 3', category: 'Performance' }
      ]
      
      expect(store.testsByCategory).toEqual({
        Security: [
          { id: '1', name: 'Test 1', category: 'Security' },
          { id: '2', name: 'Test 2', category: 'Security' }
        ],
        Performance: [
          { id: '3', name: 'Test 3', category: 'Performance' }
        ]
      })
    })
  })

  describe('Actions', () => {
    it('should clear results', () => {
      const store = useTestStore()
      
      store.testResults = {
        test1: { status: 'passed' },
        test2: { status: 'failed' }
      }
      
      store.clearResults()
      
      expect(store.testResults).toEqual({})
    })

    it('should throw error when running test without URL', async () => {
      const store = useTestStore()
      
      await expect(store.runTest('test1', '')).rejects.toThrow('الرجاء إدخال عنوان URL المستهدف')
    })
  })
})

