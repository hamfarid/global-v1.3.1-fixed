const logger = require('../utils/logger');
/**
 * JWT Utilities Tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  decodeToken
} from '../../utils/jwt.js';

describe('JWT Utilities', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret-key';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
  });

  describe('generateAccessToken', () => {
    it('should generate access token', () => {
      const payload = { userId: 1, email: 'test@example.com' };
      const token = generateAccessToken(payload);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
    });

    it('should include payload in token', () => {
      const payload = { userId: 1 };
      const token = generateAccessToken(payload);
      const decoded = decodeToken(token);
      
      expect(decoded.userId).toBe(1);
    });
  });

  describe('generateRefreshToken', () => {
    it('should generate refresh token', () => {
      const payload = { userId: 1 };
      const token = generateRefreshToken(payload);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
    });
  });

  describe('verifyToken', () => {
    it('should verify valid token', () => {
      const payload = { userId: 1 };
      const token = generateAccessToken(payload);
      const verified = verifyToken(token);
      
      expect(verified).toBeDefined();
      expect(verified.userId).toBe(1);
    });

    it('should reject invalid token', () => {
      const invalidToken = 'invalid.token.here';
      
      expect(() => verifyToken(invalidToken)).toThrow();
    });
  });

  describe('decodeToken', () => {
    it('should decode token without verification', () => {
      const payload = { userId: 1 };
      const token = generateAccessToken(payload);
      const decoded = decodeToken(token);
      
      expect(decoded).toBeDefined();
      expect(decoded.userId).toBe(1);
    });
  });
});

