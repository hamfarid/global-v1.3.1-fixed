const logger = require('../utils/logger');
/**
 * Test Helpers
 * 
 * Reusable utilities for backend testing.
 * Following GLOBAL_PROFESSIONAL_CORE_PROMPT guidelines:
 * - Phase 3: REFACTOR - Create reusable utilities
 * 
 * @fileoverview Test helper functions and utilities
 */

import { vi } from 'vitest';

// ============================================================================
// MOCK FACTORIES
// ============================================================================

/**
 * Create a mock Express request object
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock request object
 */
export function createMockRequest(overrides = {}) {
  return {
    method: 'GET',
    url: '/api/test',
    originalUrl: '/api/test',
    ip: '127.0.0.1',
    body: {},
    params: {},
    query: {},
    headers: {},
    get: vi.fn((header) => {
      const headers = {
        'user-agent': 'test-agent',
        'content-type': 'application/json',
        ...overrides.headers
      };
      return headers[header.toLowerCase()];
    }),
    ...overrides
  };
}

/**
 * Create a mock Express response object
 * @returns {Object} Mock response object
 */
export function createMockResponse() {
  const res = {
    statusCode: 200,
    _data: null,
    _headers: {},
    
    status: vi.fn(function(code) {
      this.statusCode = code;
      return this;
    }),
    
    json: vi.fn(function(data) {
      this._data = data;
      return this;
    }),
    
    send: vi.fn(function(data) {
      this._data = data;
      return this;
    }),
    
    setHeader: vi.fn(function(name, value) {
      this._headers[name] = value;
      return this;
    }),
    
    getHeader: vi.fn(function(name) {
      return this._headers[name];
    }),
    
    end: vi.fn()
  };
  
  return res;
}

/**
 * Create a mock next function
 * @returns {Function} Mock next function
 */
export function createMockNext() {
  return vi.fn();
}

// ============================================================================
// TEST DATA GENERATORS
// ============================================================================

/**
 * Generate a random test ID
 * @returns {string} Random test ID
 */
export function generateTestId() {
  return `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Generate a random run ID
 * @returns {string} Random run ID
 */
export function generateRunId() {
  return `run_${Date.now()}`;
}

/**
 * Generate mock test result
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock test result
 */
export function createMockTestResult(overrides = {}) {
  return {
    id: generateTestId(),
    name: 'Test Name',
    status: 'passed',
    duration: Math.floor(Math.random() * 5000),
    timestamp: new Date().toISOString(),
    details: {},
    ...overrides
  };
}

/**
 * Generate mock test run
 * @param {number} testCount - Number of tests
 * @returns {Object} Mock test run
 */
export function createMockTestRun(testCount = 10) {
  const results = [];
  
  for (let i = 0; i < testCount; i++) {
    const status = Math.random() > 0.8 ? 'failed' : 'passed';
    results.push(createMockTestResult({ status }));
  }
  
  const passed = results.filter(r => r.status === 'passed').length;
  const failed = results.filter(r => r.status === 'failed').length;
  
  return {
    id: generateRunId(),
    status: 'completed',
    targetUrl: 'https://example.com',
    startTime: new Date(Date.now() - 60000).toISOString(),
    endTime: new Date().toISOString(),
    results,
    summary: {
      total: testCount,
      passed,
      failed,
      successRate: Math.round((passed / testCount) * 100)
    }
  };
}

/**
 * Generate mock analysis results
 * @returns {Object} Mock analysis results
 */
export function createMockAnalysisResults() {
  return {
    timestamp: new Date().toISOString(),
    targetUrl: 'https://example.com',
    overallScore: Math.floor(Math.random() * 40) + 60,
    dns: {
      hostname: 'example.com',
      records: {
        A: ['93.184.216.34'],
        AAAA: ['2606:2800:220:1:248:1893:25c8:1946'],
        MX: ['mail.example.com'],
        NS: ['ns1.example.com', 'ns2.example.com']
      }
    },
    ssl: {
      grade: ['A+', 'A', 'B', 'C'][Math.floor(Math.random() * 4)],
      tlsVersion: '1.3',
      cipher: 'TLS_AES_256_GCM_SHA384',
      validFrom: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      validTo: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
    },
    performance: {
      ttfb: Math.floor(Math.random() * 200) + 50,
      totalTime: Math.floor(Math.random() * 1000) + 200,
      performanceScore: Math.floor(Math.random() * 30) + 70
    },
    security: {
      securityScore: Math.floor(Math.random() * 30) + 70,
      headersPresent: ['X-XSS-Protection', 'X-Frame-Options', 'X-Content-Type-Options'],
      headersMissing: ['Content-Security-Policy', 'Strict-Transport-Security']
    },
    errors: []
  };
}

// ============================================================================
// ASSERTION HELPERS
// ============================================================================

/**
 * Assert response is successful
 * @param {Object} response - Mock response object
 */
export function assertSuccessResponse(response) {
  expect(response._data).toBeDefined();
  expect(response._data.success).toBe(true);
}

/**
 * Assert response is error
 * @param {Object} response - Mock response object
 * @param {number} statusCode - Expected status code
 */
export function assertErrorResponse(response, statusCode = 400) {
  expect(response.statusCode).toBe(statusCode);
  expect(response._data).toBeDefined();
  expect(response._data.success).toBe(false);
}

/**
 * Assert array is not empty
 * @param {Array} arr - Array to check
 */
export function assertNotEmpty(arr) {
  expect(Array.isArray(arr)).toBe(true);
  expect(arr.length).toBeGreaterThan(0);
}

// ============================================================================
// TIMING HELPERS
// ============================================================================

/**
 * Wait for specified milliseconds
 * @param {number} ms - Milliseconds to wait
 * @returns {Promise} Promise that resolves after delay
 */
export function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Flush all pending promises
 * @returns {Promise} Promise that resolves after microtask queue is empty
 */
export function flushPromises() {
  return new Promise(resolve => setImmediate(resolve));
}

// ============================================================================
// URL HELPERS
// ============================================================================

/**
 * Create valid test URL
 * @param {string} path - URL path
 * @returns {string} Full URL
 */
export function createTestUrl(path = '/') {
  return `http://localhost:1005${path}`;
}

/**
 * Normalize URL (add https if missing)
 * @param {string} url - URL to normalize
 * @returns {string} Normalized URL
 */
export function normalizeUrl(url) {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return `https://${url}`;
  }
  return url;
}

// ============================================================================
// EXPORT ALL HELPERS
// ============================================================================

export default {
  createMockRequest,
  createMockResponse,
  createMockNext,
  generateTestId,
  generateRunId,
  createMockTestResult,
  createMockTestRun,
  createMockAnalysisResults,
  assertSuccessResponse,
  assertErrorResponse,
  assertNotEmpty,
  wait,
  flushPromises,
  createTestUrl,
  normalizeUrl
};

