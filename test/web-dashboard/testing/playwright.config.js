// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * Playwright Configuration
 * @see https://playwright.dev/docs/test-configuration
 */
module.exports = defineConfig({
  testDir: './playwright-tests',
  
  /* Test timeout - increased for stability */
  timeout: 60000,
  
  /* Run tests in files in parallel - reduced for stability */
  fullyParallel: false,
  
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  
  /* Retry failed tests */
  retries: 1,
  
  /* Limit parallel workers for stability */
  workers: 4,
  
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'playwright-results.json' }],
    ['list']
  ],
  
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: 'http://localhost:1505', // Updated to match actual frontend port
    
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    
    /* Screenshot on failure */
    screenshot: 'only-on-failure',
    
    /* Video on failure */
    video: 'retain-on-failure',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  /* Run your local dev server before starting the tests */
  /* Note: Set reuseExistingServer to true if servers are already running */
  webServer: [
    {
      command: 'cd ../backend && npm start',
      url: 'http://localhost:1005/api/health',
      reuseExistingServer: true, // Use existing server if running
      timeout: 60000, // Reduced timeout
      stdout: 'ignore',
      stderr: 'pipe',
    },
    {
      command: 'cd ../frontend && npm run dev',
      url: 'http://localhost:1505', // Updated to match actual frontend port
      reuseExistingServer: true, // Use existing server if running
      timeout: 60000, // Reduced timeout
      stdout: 'ignore',
      stderr: 'pipe',
    },
  ],
});

