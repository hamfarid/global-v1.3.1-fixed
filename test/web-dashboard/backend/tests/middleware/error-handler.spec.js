const logger = require('../utils/logger');
/**
 * Error Handler Middleware Tests
 * 
 * Following GLOBAL_PROFESSIONAL_CORE_PROMPT guidelines:
 * - Phase 4: Testing (RORLOC Methodology)
 * - Zero-tolerance: All error types must be handled
 * 
 * @fileoverview Tests for error-handler.js middleware
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Import the module
const {
  AppError,
  ErrorTypes,
  errorHandler,
  asyncHandler,
  notFoundHandler,
  logError
} = require('../../middleware/error-handler');

describe('Error Handler Middleware', () => {
  // ============================================================================
  // PHASE 4: LOCATE - APPERROR CLASS TESTS
  // ============================================================================

  describe('AppError Class', () => {
    it('creates an error with correct properties', () => {
      const error = new AppError('Test error', 400, 'TEST_ERROR', { field: 'value' });
      
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(AppError);
      expect(error.message).toBe('Test error');
      expect(error.statusCode).toBe(400);
      expect(error.errorCode).toBe('TEST_ERROR');
      expect(error.details).toEqual({ field: 'value' });
      expect(error.isOperational).toBe(true);
    });

    it('creates an error with default values', () => {
      const error = new AppError('Simple error', 500);
      
      expect(error.message).toBe('Simple error');
      expect(error.statusCode).toBe(500);
      expect(error.errorCode).toBeNull();
      expect(error.details).toBeNull();
    });

    it('captures stack trace', () => {
      const error = new AppError('Stack test', 400);
      
      expect(error.stack).toBeDefined();
      // Stack trace contains either 'AppError' or 'Error' depending on JS engine
      expect(error.stack).toContain('Stack test');
    });
  });

  // ============================================================================
  // ERROR TYPES TESTS
  // ============================================================================

  describe('ErrorTypes', () => {
    it('contains all required error types', () => {
      expect(ErrorTypes.VALIDATION_ERROR).toBe('VALIDATION_ERROR');
      expect(ErrorTypes.NOT_FOUND).toBe('NOT_FOUND');
      expect(ErrorTypes.UNAUTHORIZED).toBe('UNAUTHORIZED');
      expect(ErrorTypes.FORBIDDEN).toBe('FORBIDDEN');
      expect(ErrorTypes.INTERNAL_ERROR).toBe('INTERNAL_ERROR');
      expect(ErrorTypes.EXTERNAL_API_ERROR).toBe('EXTERNAL_API_ERROR');
      expect(ErrorTypes.TIMEOUT_ERROR).toBe('TIMEOUT_ERROR');
      expect(ErrorTypes.NETWORK_ERROR).toBe('NETWORK_ERROR');
      expect(ErrorTypes.TEST_EXECUTION_ERROR).toBe('TEST_EXECUTION_ERROR');
      expect(ErrorTypes.ANALYSIS_ERROR).toBe('ANALYSIS_ERROR');
    });

    it('has 10 error types', () => {
      expect(Object.keys(ErrorTypes).length).toBe(10);
    });
  });

  // ============================================================================
  // ERROR HANDLER MIDDLEWARE TESTS
  // ============================================================================

  describe('errorHandler Middleware', () => {
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
      mockReq = {
        method: 'GET',
        url: '/api/test',
        ip: '127.0.0.1',
        get: vi.fn().mockReturnValue('test-agent'),
        originalUrl: '/api/test'
      };

      mockRes = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn()
      };

      mockNext = vi.fn();

      // Suppress logger.error
      vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('handles AppError correctly', () => {
      const error = new AppError('Test error', 400, 'VALIDATION_ERROR');
      
      errorHandler(error, mockReq, mockRes, mockNext);
      
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: expect.objectContaining({
            message: 'Test error',
            code: 'VALIDATION_ERROR',
            statusCode: 400
          })
        })
      );
    });

    it('handles generic Error with default status', () => {
      const error = new Error('Generic error');
      
      errorHandler(error, mockReq, mockRes, mockNext);
      
      expect(mockRes.status).toHaveBeenCalledWith(500);
    });

    it('handles ValidationError', () => {
      const error = new Error('Validation failed');
      error.name = 'ValidationError';
      error.errors = ['Field is required'];
      
      errorHandler(error, mockReq, mockRes, mockNext);
      
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            code: 'VALIDATION_ERROR'
          })
        })
      );
    });

    it('handles CastError', () => {
      const error = new Error('Invalid ID');
      error.name = 'CastError';
      
      errorHandler(error, mockReq, mockRes, mockNext);
      
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('handles ENOTFOUND network error', () => {
      const error = new Error('Connection failed');
      error.code = 'ENOTFOUND';
      error.hostname = 'example.com';
      
      errorHandler(error, mockReq, mockRes, mockNext);
      
      expect(mockRes.status).toHaveBeenCalledWith(503);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            code: 'NETWORK_ERROR'
          })
        })
      );
    });

    it('handles ECONNREFUSED network error', () => {
      const error = new Error('Connection refused');
      error.code = 'ECONNREFUSED';
      
      errorHandler(error, mockReq, mockRes, mockNext);
      
      expect(mockRes.status).toHaveBeenCalledWith(503);
    });

    it('handles ETIMEDOUT timeout error', () => {
      const error = new Error('Connection timeout');
      error.code = 'ETIMEDOUT';
      
      errorHandler(error, mockReq, mockRes, mockNext);
      
      expect(mockRes.status).toHaveBeenCalledWith(504);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            code: 'TIMEOUT_ERROR'
          })
        })
      );
    });

    it('handles ERR_INVALID_URL error', () => {
      const error = new Error('Invalid URL');
      error.code = 'ERR_INVALID_URL';
      error.input = 'invalid-url';
      
      errorHandler(error, mockReq, mockRes, mockNext);
      
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('includes timestamp in response', () => {
      const error = new AppError('Test', 400);
      
      errorHandler(error, mockReq, mockRes, mockNext);
      
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            timestamp: expect.any(String)
          })
        })
      );
    });
  });

  // ============================================================================
  // ASYNC HANDLER TESTS
  // ============================================================================

  describe('asyncHandler', () => {
    it('wraps async functions correctly', async () => {
      const mockFn = vi.fn().mockResolvedValue('success');
      const mockReq = {};
      const mockRes = {};
      const mockNext = vi.fn();
      
      const wrapped = asyncHandler(mockFn);
      await wrapped(mockReq, mockRes, mockNext);
      
      expect(mockFn).toHaveBeenCalledWith(mockReq, mockRes, mockNext);
    });

    it('catches async errors and calls next', async () => {
      const error = new Error('Async error');
      const mockFn = vi.fn().mockRejectedValue(error);
      const mockReq = {};
      const mockRes = {};
      const mockNext = vi.fn();
      
      const wrapped = asyncHandler(mockFn);
      await wrapped(mockReq, mockRes, mockNext);
      
      expect(mockNext).toHaveBeenCalledWith(error);
    });

    it('handles synchronous functions', async () => {
      const mockFn = vi.fn().mockReturnValue('sync result');
      const mockReq = {};
      const mockRes = {};
      const mockNext = vi.fn();
      
      const wrapped = asyncHandler(mockFn);
      await wrapped(mockReq, mockRes, mockNext);
      
      expect(mockFn).toHaveBeenCalled();
    });
  });

  // ============================================================================
  // NOT FOUND HANDLER TESTS
  // ============================================================================

  describe('notFoundHandler', () => {
    it('creates 404 error for missing routes', () => {
      const mockReq = { originalUrl: '/api/unknown' };
      const mockRes = {};
      const mockNext = vi.fn();
      
      notFoundHandler(mockReq, mockRes, mockNext);
      
      expect(mockNext).toHaveBeenCalled();
      
      const error = mockNext.mock.calls[0][0];
      expect(error).toBeInstanceOf(AppError);
      expect(error.statusCode).toBe(404);
      expect(error.errorCode).toBe('NOT_FOUND');
      expect(error.message).toContain('/api/unknown');
    });
  });

  // ============================================================================
  // LOG ERROR TESTS
  // ============================================================================

  describe('logError', () => {
    it('logs error with request context', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      const error = new AppError('Log test', 400, 'TEST');
      const mockReq = {
        method: 'POST',
        url: '/api/test',
        ip: '192.168.1.1',
        get: vi.fn().mockReturnValue('Mozilla/5.0')
      };
      
      logError(error, mockReq);
      
      expect(consoleSpy).toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });
  });
});

