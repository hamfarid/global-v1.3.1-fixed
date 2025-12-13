const logger = require('../utils/logger');
/**
 * Vitest Backend Setup File
 * 
 * This file runs before each test file.
 * Configure environment, mocks, and test utilities.
 * 
 * Following GLOBAL_PROFESSIONAL_CORE_PROMPT guidelines:
 * - Phase 4: Testing (RORLOC Methodology)
 * - Zero-tolerance: All endpoints must be tested
 */

import { vi, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';

// ============================================================================
// ENVIRONMENT SETUP
// ============================================================================

// Set test environment
process.env.NODE_ENV = 'test';
process.env.PORT = '4006'; // Different port for tests

// ============================================================================
// TEST LIFECYCLE HOOKS
// ============================================================================

beforeAll(() => {
  logger.debug('🧪 Starting Backend Test Suite...');
});

afterAll(() => {
  logger.debug('✅ Backend Test Suite Completed');
});

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

// ============================================================================
// GLOBAL TEST UTILITIES
// ============================================================================

/**
 * Wait for a specified time
 * @param {number} ms - Milliseconds to wait
 */
global.wait = (ms = 0) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Flush all pending promises
 */
global.flushPromises = () => new Promise(resolve => setImmediate(resolve));

logger.debug('✅ Backend Vitest setup complete');
