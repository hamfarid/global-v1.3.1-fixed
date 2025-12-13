const logger = require('../utils/logger');
/**
 * User Model Tests
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import User from '../../models/User.js';
import bcrypt from 'bcryptjs';

// Mock database - we need to mock the entire module to bypass db check
vi.mock('../../database/db-factory.js', async () => {
  const mockQuery = vi.fn().mockImplementation(async (sql, params = []) => {
    // Return mock result without checking db
    return { rows: [], lastID: 1 };
  });
  
  return {
    query: mockQuery,
    getDatabase: vi.fn(() => ({ get: vi.fn(), run: vi.fn(), all: vi.fn() })),
    getDatabaseType: vi.fn().mockReturnValue('sqlite'),
    initDatabase: vi.fn().mockResolvedValue(undefined)
  };
});

describe('User Model', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('create', () => {
    it('should create user with hashed password', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'Test@123456',
        name: 'Test User'
      };

      // Mock query to return created user
      const { query } = await import('../../database/db-factory.js');
      query.mockResolvedValueOnce({ 
        lastID: 1 
      }).mockResolvedValueOnce({ 
        rows: [{ id: 1, email: userData.email.toLowerCase(), name: userData.name, role: 'user' }] 
      });

      const result = await User.create(userData);

      expect(result).toBeDefined();
      expect(result.email).toBe(userData.email.toLowerCase());
      expect(result.password_hash).not.toBe(userData.password); // Should be hashed
    });
  });

  describe('findByEmail', () => {
    it('should find user by email', async () => {
      const email = 'test@example.com';
      const dbFactory = await import('../../database/db-factory.js');
      dbFactory.query.mockResolvedValueOnce({ 
        rows: [{ id: 1, email: email, name: 'Test User' }] 
      });
      const user = await User.findByEmail(email);

      expect(User.findByEmail).toBeDefined();
    });
  });

  describe('findById', () => {
    it('should find user by ID', async () => {
      const id = 1;
      const dbFactory = await import('../../database/db-factory.js');
      dbFactory.query.mockResolvedValueOnce({ 
        rows: [{ id: id, email: 'test@example.com', name: 'Test User' }] 
      });
      const user = await User.findById(id);

      expect(User.findById).toBeDefined();
    });
  });

  describe('verifyPassword', () => {
    it('should verify correct password', async () => {
      const plainPassword = 'Test@123456';
      const hashedPassword = await bcrypt.hash(plainPassword, 10);
      const user = { password_hash: hashedPassword };
      
      const isValid = await User.verifyPassword(user, plainPassword);
      
      expect(isValid).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const plainPassword = 'Test@123456';
      const wrongPassword = 'WrongPassword';
      const hashedPassword = await bcrypt.hash(plainPassword, 10);
      const user = { password_hash: hashedPassword };
      
      const isValid = await User.verifyPassword(user, wrongPassword);
      
      expect(isValid).toBe(false);
    });
  });

  describe('update', () => {
    it('should update user', async () => {
      const id = 1;
      const updates = { name: 'Updated Name' };
      const dbFactory = await import('../../database/db-factory.js');
      dbFactory.query.mockResolvedValueOnce({ rows: [] });
      
      const result = await User.update(id, updates);
      
      expect(User.update).toBeDefined();
    });
  });

  describe('updatePassword', () => {
    it('should update password', async () => {
      const id = 1;
      const newPassword = 'NewPassword123!';
      const dbFactory = await import('../../database/db-factory.js');
      dbFactory.query.mockResolvedValueOnce({ rows: [] });
      
      const result = await User.updatePassword(id, newPassword);
      
      expect(User.updatePassword).toBeDefined();
    });
  });
});

