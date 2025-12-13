const logger = require('../utils/logger');
/**
 * Validator Middleware Tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { validate, validateEmail, validateURL, validatePassword } from '../../middleware/validator.js';

describe('Validator Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      body: {},
      query: {},
      params: {}
    };
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis()
    };
    next = vi.fn();
  });

  describe('validateEmail', () => {
    it('should validate correct email', () => {
      const result = validateEmail('test@example.com');
      expect(result).toBe(true);
    });

    it('should reject invalid email', () => {
      const result = validateEmail('invalid-email');
      expect(result).toBe(false);
    });
  });

  describe('validateURL', () => {
    it('should validate correct URL', () => {
      const result = validateURL('https://example.com');
      expect(result).toBe(true);
    });

    it('should reject invalid URL', () => {
      const result = validateURL('not-a-url');
      expect(result).toBe(false);
    });
  });

  describe('validatePassword', () => {
    it('should validate strong password', () => {
      const result = validatePassword('StrongPass123!');
      expect(result.valid).toBe(true);
    });

    it('should reject weak password', () => {
      const result = validatePassword('weak');
      expect(result.valid).toBe(false);
    });
  });

  describe('validate', () => {
    it('should validate request with schema', () => {
      const schema = {
        required: ['email']
      };

      req.body = { email: 'test@example.com' };
      
      const middleware = validate(schema);
      middleware(req, res, next);
      
      // Should call next if valid
      expect(next).toHaveBeenCalled();
    });

    it('should reject request with missing required fields', () => {
      const schema = {
        required: ['email']
      };

      req.body = {};
      
      const middleware = validate(schema);
      middleware(req, res, next);
      
      // Should return error if invalid
      expect(res.status).toHaveBeenCalled();
    });
  });
});

