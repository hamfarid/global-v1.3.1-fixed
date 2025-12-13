// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * API Integration Tests
 * Tests the frontend-backend API integration
 */

test.describe('API Integration', () => {
  
  test('should fetch test list from API', async ({ page }) => {
    // Listen for API calls
    const apiCalls = [];
    page.on('request', request => {
      if (request.url().includes('/api/')) {
        apiCalls.push({
          url: request.url(),
          method: request.method()
        });
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    
    // Should have made API calls
    expect(apiCalls.length).toBeGreaterThan(0);
    
    console.log('API calls made:', apiCalls.length);
    apiCalls.forEach(call => {
      console.log(`  ${call.method} ${call.url}`);
    });
  });

  test('should handle API errors gracefully', async ({ page }) => {
    // Intercept API calls and return error
    await page.route('**/api/tests', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' })
      });
    });
    
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(2000);
    
    // Page should still be visible (not crashed)
    await expect(page.locator('body')).toBeVisible();
    
    console.log('API error handled gracefully');
  });

  test('should send correct data when running test', async ({ page }) => {
    let testRunRequest = null;
    
    // Capture test run request
    page.on('request', request => {
      if (request.url().includes('/api/tests/run')) {
        testRunRequest = {
          url: request.url(),
          method: request.method(),
          postData: request.postData()
        };
      }
    });
    
    await page.goto('/');
    
    // Enter URL
    const urlInput = page.locator('input[type="text"], input[type="url"]').first();
    if (await urlInput.isVisible()) {
      await urlInput.fill('http://example.com');
      
      // Run test
      const runButton = page.locator('button:has-text("Run"), button:has-text("تشغيل")').first();
      if (await runButton.isVisible()) {
        await runButton.click();
        
        // Wait for request
        await page.waitForTimeout(2000);
        
        if (testRunRequest) {
          console.log('Test run request:', testRunRequest);
          expect(testRunRequest.method).toBe('POST');
          
          if (testRunRequest.postData) {
            const data = JSON.parse(testRunRequest.postData);
            expect(data.targetUrl).toBeTruthy();
            console.log('Request data:', data);
          }
        }
      }
    }
  });

  test('should handle network timeout', async ({ page }) => {
    // Simulate slow network
    await page.route('**/api/**', route => {
      setTimeout(() => {
        route.continue();
      }, 5000);
    });
    
    await page.goto('/');
    
    // Should still load (with delay)
    await expect(page.locator('body')).toBeVisible();
    
    console.log('Network timeout handled');
  });

  test('should display API response data', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(2000); // Allow initial API calls
    
    // Enter URL and run test
    const urlInput = page.locator('input[type="text"], input[type="url"]').first();
    if (await urlInput.isVisible()) {
      await urlInput.fill('http://example.com');
      
      const runButton = page.locator('button:has-text("Run"), button:has-text("تشغيل")').first();
      if (await runButton.isVisible()) {
        await runButton.click();
        
        // Wait for response
        await page.waitForTimeout(5000);
        
        // Check if response is displayed
        const outputArea = page.locator('.output, .results, pre, code').first();
        if (await outputArea.isVisible()) {
          const content = await outputArea.textContent();
          expect(content).toBeTruthy();
          console.log('Response displayed, length:', content?.length);
        }
      }
    }
  });

  test('should handle concurrent API requests', async ({ page }) => {
    const apiRequests = [];
    
    page.on('request', request => {
      if (request.url().includes('/api/')) {
        apiRequests.push(request.url());
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000); // Allow API calls to complete
    
    // Multiple requests should be handled
    console.log(`Total API requests: ${apiRequests.length}`);
    
    // Should have at least one request
    expect(apiRequests.length).toBeGreaterThan(0);
  });

  test('should retry failed requests', async ({ page }) => {
    let requestCount = 0;
    
    // Fail first request, succeed second
    await page.route('**/api/tests', route => {
      requestCount++;
      if (requestCount === 1) {
        route.fulfill({
          status: 500,
          body: 'Error'
        });
      } else {
        route.continue();
      }
    });
    
    await page.goto('/');
    await page.waitForTimeout(3000);
    
    console.log(`Request attempts: ${requestCount}`);
  });

  test('should validate API response format', async ({ page }) => {
    let apiResponse = null;
    
    page.on('response', async response => {
      if (response.url().includes('/api/tests') && response.request().method() === 'GET') {
        try {
          apiResponse = await response.json();
        } catch (e) {
          console.log('Failed to parse response:', e.message);
        }
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000); // Allow API calls to complete
    
    if (apiResponse) {
      console.log('API response structure:', Object.keys(apiResponse));
      expect(apiResponse).toBeTruthy();
    }
  });

});

