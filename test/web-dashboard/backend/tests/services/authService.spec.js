const logger = require('../utils/logger');
/**
 * Auth Service Tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import authService from '../../services/authService.js';
import User from '../../models/User.js';
import { generateTokenPair, verifyToken } from '../../utils/jwt.js';

// Mock dependencies
vi.mock('../../models/User.js');
const mockQuery = vi.fn().mockResolvedValue({ rows: [] });
vi.mock('../../database/db-factory.js', () => ({
  query: mockQuery,
  getDatabaseType: vi.fn().mockReturnValue('sqlite')
}));
vi.mock('../../utils/jwt.js', async () => {
  const actual = await vi.importActual('../../utils/jwt.js');
  return {
    ...actual,
    generateTokenPair: vi.fn(),
    verifyToken: vi.fn()
  };
});

describe('Auth Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('register', () => {
    it('should register new user', async () => {
      const userData = {
        email: 'new@example.com',
        password: 'Test@123456',
        name: 'New User'
      };

      User.findByEmail.mockResolvedValue(null);
      User.create.mockResolvedValue({ id: 1, ...userData });
      generateTokenPair.mockReturnValue({
        accessToken: 'access-token',
        refreshToken: 'refresh-token'
      });

      const result = await authService.register(userData);

      expect(result).toBeDefined();
      expect(result.user).toBeDefined();
      expect(result.tokens).toBeDefined();
    });

    it('should reject duplicate email', async () => {
      const userData = {
        email: 'existing@example.com',
        password: 'Test@123456'
      };

      User.findByEmail.mockResolvedValue({ id: 1, email: userData.email });

      await expect(authService.register(userData)).rejects.toThrow();
    });
  });

  describe('login', () => {
    it('should login with correct credentials', async () => {
      const email = 'test@example.com';
      const password = 'Test@123456';

      const hashedPassword = await import('bcryptjs').then(bcrypt => 
        bcrypt.default.hashSync(password, 10)
      );

      // Mock User.findByEmail
      User.findByEmail.mockResolvedValue({
        id: 1,
        email: email,
        password_hash: hashedPassword,
        is_active: true
      });

      // Mock User.verifyPassword
      User.verifyPassword = vi.fn().mockResolvedValue(true);
      
      // Mock User.updateLastLogin
      User.updateLastLogin = vi.fn().mockResolvedValue(undefined);

      generateTokenPair.mockReturnValue({
        accessToken: 'access-token',
        refreshToken: 'refresh-token'
      });

      const result = await authService.login(email, password);

      expect(result).toBeDefined();
      expect(result.user).toBeDefined();
      expect(result.tokens).toBeDefined();
    });

    it('should reject incorrect password', async () => {
      const email = 'test@example.com';
      const password = 'WrongPassword';

      const hashedPassword = await import('bcryptjs').then(bcrypt => 
        bcrypt.default.hashSync('Test@123456', 10)
      );

      User.findByEmail.mockResolvedValue({
        id: 1,
        email: email,
        password: hashedPassword,
        is_active: true
      });

      User.verifyPassword = vi.fn().mockResolvedValue(false);

      await expect(authService.login(email, password)).rejects.toThrow();
    });
  });

  describe('refreshToken', () => {
    it('should refresh access token', async () => {
      const refreshToken = 'valid-refresh-token';
      
      // Mock verifyToken to return decoded token
      verifyToken.mockReturnValue({
        userId: 1,
        email: 'test@example.com',
        type: 'refresh'
      });

      // Mock database query for checkRefreshToken (first call)
      mockQuery.mockResolvedValueOnce({ 
        rows: [{ id: 1, user_id: 1, token: refreshToken }] 
      });

      // Mock User.findById
      User.findById.mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        role: 'user'
      });

      // Mock database query for updateRefreshToken (second call)
      mockQuery.mockResolvedValueOnce({ rows: [] });

      generateTokenPair.mockReturnValue({
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token'
      });

      const result = await authService.refreshToken(refreshToken);

      expect(result).toBeDefined();
      expect(result.accessToken).toBe('new-access-token');
      expect(result.refreshToken).toBe('new-refresh-token');
    });
  });
});

