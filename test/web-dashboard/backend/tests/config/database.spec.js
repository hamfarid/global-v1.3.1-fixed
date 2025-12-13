const logger = require('../utils/logger');
/**
 * Database Config Tests
 */

import { describe, it, expect } from 'vitest';
import dbConfig from '../../config/database.js';

describe('Database Config', () => {
  it('should export config object', () => {
    expect(dbConfig).toBeDefined();
    expect(typeof dbConfig).toBe('object');
  });

  it('should have database type', () => {
    expect(dbConfig.config).toBeDefined();
    expect(dbConfig.config.type).toBeDefined();
  });

  it('should support SQLite', () => {
    expect(['sqlite', 'postgres']).toContain(dbConfig.config.type);
  });
});

