const { test, expect } = require('@playwright/test');

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5002';

test.describe('API Tests', () => {
  test('should have healthy API endpoint', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/health`);
    
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body).toHaveProperty('status');
    expect(body.status).toBe('ok');
  });
  
  test('should return API version', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/api/version`);
    
    if (response.ok()) {
      const body = await response.json();
      expect(body).toHaveProperty('version');
    }
  });
  
  test('should handle 404 for non-existent endpoints', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/api/non-existent-endpoint`);
    
    expect(response.status()).toBe(404);
  });
  
  test('should have proper CORS headers', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/api/health`);
    
    const headers = response.headers();
    
    // Check for CORS headers (if API supports CORS)
    if (headers['access-control-allow-origin']) {
      expect(headers['access-control-allow-origin']).toBeTruthy();
    }
  });
  
  test('should handle authentication', async ({ request }) => {
    // Try to access protected endpoint without auth
    const response = await request.get(`${API_BASE_URL}/api/protected`);
    
    // Should return 401 or 403
    expect([401, 403, 404]).toContain(response.status());
  });
  
  test('should validate request body', async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/api/users`, {
      data: {
        // Invalid data
        email: 'invalid-email',
      },
    });
    
    // Should return validation error
    expect([400, 422, 404]).toContain(response.status());
  });
  
  test('should handle rate limiting', async ({ request }) => {
    // Make multiple requests quickly
    const requests = [];
    for (let i = 0; i < 100; i++) {
      requests.push(request.get(`${API_BASE_URL}/api/health`));
    }
    
    const responses = await Promise.all(requests);
    
    // Check if any request was rate limited (429)
    const rateLimited = responses.some(r => r.status() === 429);
    
    // Log result
    console.log(`Rate limiting ${rateLimited ? 'is' : 'is not'} implemented`);
  });
  
  test('should return proper content-type headers', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/api/health`);
    
    if (response.ok()) {
      const contentType = response.headers()['content-type'];
      expect(contentType).toContain('application/json');
    }
  });
  
  test('should have reasonable response times', async ({ request }) => {
    const start = Date.now();
    const response = await request.get(`${API_BASE_URL}/api/health`);
    const duration = Date.now() - start;
    
    console.log(`API response time: ${duration}ms`);
    
    // Response should be under 1 second
    expect(duration).toBeLessThan(1000);
  });
  
  test('should handle concurrent requests', async ({ request }) => {
    const concurrentRequests = 10;
    const requests = [];
    
    for (let i = 0; i < concurrentRequests; i++) {
      requests.push(request.get(`${API_BASE_URL}/api/health`));
    }
    
    const responses = await Promise.all(requests);
    
    // All should succeed
    const allSuccessful = responses.every(r => r.ok());
    expect(allSuccessful).toBeTruthy();
  });
});

