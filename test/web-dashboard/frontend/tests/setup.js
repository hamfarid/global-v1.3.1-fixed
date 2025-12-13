/**
 * Vitest Setup File
 * 
 * This file runs before each test file.
 * Configure global mocks, setup test environment, and add custom matchers.
 * 
 * Following GLOBAL_PROFESSIONAL_CORE_PROMPT guidelines:
 * - Phase 4: Testing (RORLOC Methodology)
 * - Zero-tolerance: All tests must be documented
 */

import { vi } from 'vitest'
import { config } from '@vue/test-utils'

// ============================================================================
// GLOBAL MOCKS
// ============================================================================

// Mock window.matchMedia (required for responsive tests)
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

// Mock fetch API
global.fetch = vi.fn()

// Mock canvas for Chart.js
HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
  fillRect: vi.fn(),
  clearRect: vi.fn(),
  getImageData: vi.fn(() => ({ data: [] })),
  putImageData: vi.fn(),
  createImageData: vi.fn(() => []),
  setTransform: vi.fn(),
  drawImage: vi.fn(),
  save: vi.fn(),
  restore: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  closePath: vi.fn(),
  stroke: vi.fn(),
  fill: vi.fn(),
  translate: vi.fn(),
  scale: vi.fn(),
  rotate: vi.fn(),
  arc: vi.fn(),
  fillText: vi.fn(),
  strokeText: vi.fn(),
  measureText: vi.fn(() => ({ width: 0 })),
}))

// ============================================================================
// VUE TEST UTILS CONFIGURATION
// ============================================================================

// Global plugins
config.global.plugins = []

// Global mocks
config.global.mocks = {
  $t: (key) => key, // i18n mock
}

// Global stubs (stub heavy components)
config.global.stubs = {
  // Stub Chart.js components (they cause issues in JSDOM)
  'Bar': true,
  'Doughnut': true,
  'Line': true,
  'Pie': true,
}

// ============================================================================
// GLOBAL TEST UTILITIES
// ============================================================================

/**
 * Wait for Vue component to update
 * @param {number} ms - Milliseconds to wait
 */
global.wait = (ms = 0) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * Flush all pending promises
 */
global.flushPromises = () => new Promise(resolve => setImmediate(resolve))

console.log('✅ Vitest setup complete')
