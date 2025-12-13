const logger = require('../utils/logger');
/**
 * API Config Tests
 */

import { describe, it, expect } from 'vitest';
import apiConfig from '../../config/api.js';

describe('API Config', () => {
  it('should export config object', () => {
    expect(apiConfig).toBeDefined();
    expect(typeof apiConfig).toBe('object');
  });

  it('should have server configuration', () => {
    expect(apiConfig.server).toBeDefined();
  });

  it('should have CORS configuration', () => {
    expect(apiConfig.cors).toBeDefined();
  });

  it('should have rate limiting configuration', () => {
    expect(apiConfig.rateLimit).toBeDefined();
  });
});

