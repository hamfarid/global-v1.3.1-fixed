// Playwright MCP Server Configuration
// For Model Context Protocol integration with Playwright

const { defineConfig, devices } = require('@playwright/test');

/**
 * Playwright MCP Server Configuration
 * This config enables Playwright to work as an MCP server for automated testing
 * 
 * MCP (Model Context Protocol) allows AI tools to interact with Playwright
 * for browser automation, testing, and web scraping.
 */
module.exports = defineConfig({
  testDir: './testing/playwright-tests',
  
  /* Test timeout - increased for MCP operations */
  timeout: 120000,
  
  /* Run tests sequentially for MCP stability */
  fullyParallel: false,
  
  /* Fail the build on CI if test.only is left */
  forbidOnly: !!process.env.CI,
  
  /* Retry failed tests - important for MCP */
  retries: process.env.CI ? 2 : 1,
  
  /* Single worker for MCP server stability */
  workers: 1,
  
  /* Reporter configuration */
  reporter: [
    ['html', { 
      outputFolder: 'testing/playwright-report',
      open: 'never'
    }],
    ['json', { 
      outputFile: 'testing/playwright-results.json' 
    }],
    ['junit', {
      outputFile: 'testing/playwright-results.xml'
    }],
    ['list']
  ],
  
  /* Shared settings for all projects */
  use: {
    /* Base URL */
    baseURL: process.env.FRONTEND_URL || 'http://localhost:1051',
    
    /* Backend API URL */
    extraHTTPHeaders: {
      'Accept': 'application/json',
    },
    
    /* Collect trace when retrying */
    trace: 'on-first-retry',
    
    /* Screenshot on failure */
    screenshot: 'only-on-failure',
    
    /* Video on failure */
    video: 'retain-on-failure',
    
    /* Viewport */
    viewport: { width: 1920, height: 1080 },
    
    /* Ignore HTTPS errors */
    ignoreHTTPSErrors: true,
  },

  /* Configure projects for different browsers */
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        channel: 'chrome'
      },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  /* Run local dev server before starting tests */
  webServer: [
    {
      command: 'cd backend && npm start',
      url: 'http://localhost:1005/api/health',
      reuseExistingServer: !process.env.CI,
      timeout: 180000, // 3 minutes
      stdout: 'ignore',
      stderr: 'pipe',
    },
    {
      command: 'cd frontend && npm run dev',
      url: 'http://localhost:1051',
      reuseExistingServer: !process.env.CI,
      timeout: 180000, // 3 minutes
      stdout: 'ignore',
      stderr: 'pipe',
    },
  ],
});

