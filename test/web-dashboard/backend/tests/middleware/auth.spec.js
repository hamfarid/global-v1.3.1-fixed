const logger = require('../utils/logger');
/**
 * Auth Middleware Tests
 * 
 * Tests for JWT authentication middleware
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authenticate, optionalAuth, authorize, adminOnly } from '../../middleware/auth.js';
import jwt from 'jsonwebtoken';

// Mock JWT
vi.mock('jsonwebtoken', () => ({
  default: {
    verify: vi.fn(),
    decode: vi.fn()
  }
}));

// Mock API config
vi.mock('../../config/api.js', () => ({
  default: {
    jwt: {
      secret: 'test-secret-key'
    }
  }
}));

// Mock User model
vi.mock('../../models/User.js', () => ({
  default: {
    findById: vi.fn()
  }
}));

describe('Auth Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      headers: {},
      user: null
    };
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis()
    };
    next = vi.fn();
  });

  describe('authenticate', () => {
    it('should authenticate valid token', async () => {
      const token = 'valid-token';
      req.headers.authorization = `Bearer ${token}`;
      
      // Mock jwt.verify to return decoded token
      jwt.verify.mockReturnValue({ 
        userId: 1, 
        email: 'test@example.com',
        role: 'user'
      });

      await authenticate(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(req.user).toBeDefined();
      expect(req.user.id).toBe(1);
    });

    it('should reject missing token', async () => {
      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject invalid token', async () => {
      req.headers.authorization = 'Bearer invalid-token';
      jwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });
  });

  describe('optionalAuth', () => {
    it('should continue if no token', async () => {
      await optionalAuth(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should authenticate if token present', async () => {
      req.headers.authorization = 'Bearer valid-token';
      jwt.verify.mockReturnValue({ userId: 1 });
      
      const User = (await import('../../models/User.js')).default;
      User.findById.mockResolvedValue({ id: 1, email: 'test@example.com' });

      await optionalAuth(req, res, next);

      expect(next).toHaveBeenCalled();
    });
  });

  describe('authorize', () => {
    it('should allow authorized roles', () => {
      req.user = { role: 'admin' };
      const authorizeAdmin = authorize(['admin', 'user']);

      authorizeAdmin(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should reject unauthorized roles', () => {
      req.user = { role: 'guest' };
      const authorizeAdmin = authorize(['admin']);

      authorizeAdmin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
    });
  });

  describe('adminOnly', () => {
    it('should allow admin', () => {
      req.user = { role: 'admin' };

      adminOnly(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should reject non-admin', () => {
      req.user = { role: 'user' };

      adminOnly(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
    });
  });
});

