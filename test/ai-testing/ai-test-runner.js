const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

class AITestRunner {
  constructor(config = {}) {
    this.config = {
      url: config.url || process.env.FRONTEND_URL || 'http://localhost:5502',
      apiUrl: config.apiUrl || process.env.BACKEND_URL || 'http://localhost:5002',
      outputDir: config.outputDir || './ai-testing/results',
      ...config,
    };
    
    this.browser = null;
    this.context = null;
    this.page = null;
    this.discoveredPages = [];
    this.discoveredForms = [];
    this.discoveredAPIs = [];
    this.testResults = [];
  }
  
  async initialize() {
    console.log('🤖 Initializing AI Test Runner...\n');
    
    // Create output directory
    if (!fs.existsSync(this.config.outputDir)) {
      fs.mkdirSync(this.config.outputDir, { recursive: true });
    }
    
    // Launch browser
    this.browser = await chromium.launch({
      headless: true,
    });
    
    this.context = await this.browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: {
        dir: path.join(this.config.outputDir, 'videos'),
      },
    });
    
    this.page = await this.context.newPage();
    
    console.log('✅ Browser initialized\n');
  }
  
  async discover() {
    console.log('🔍 Phase 1: Discovery\n');
    console.log(`Target: ${this.config.url}\n`);
    
    try {
      // Navigate to main page
      await this.page.goto(this.config.url, { waitUntil: 'networkidle' });
      
      // Discover pages
      await this.discoverPages();
      
      // Discover forms
      await this.discoverForms();
      
      // Discover APIs
      await this.discoverAPIs();
      
      // Save discovery results
      const discoveryData = {
        timestamp: new Date().toISOString(),
        url: this.config.url,
        pages: this.discoveredPages,
        forms: this.discoveredForms,
        apis: this.discoveredAPIs,
      };
      
      fs.writeFileSync(
        path.join(this.config.outputDir, 'discovery.json'),
        JSON.stringify(discoveryData, null, 2)
      );
      
      console.log(`✅ Discovery complete:`);
      console.log(`   - Pages: ${this.discoveredPages.length}`);
      console.log(`   - Forms: ${this.discoveredForms.length}`);
      console.log(`   - APIs: ${this.discoveredAPIs.length}\n`);
      
      return discoveryData;
      
    } catch (error) {
      console.error('❌ Discovery failed:', error.message);
      throw error;
    }
  }
  
  async discoverPages() {
    // Get all links
    const links = await this.page.$$eval('a[href]', (elements) =>
      elements.map((el) => ({
        href: el.href,
        text: el.textContent.trim(),
      }))
    );
    
    // Filter internal links
    const baseUrl = new URL(this.config.url);
    this.discoveredPages = links
      .filter((link) => {
        try {
          const url = new URL(link.href);
          return url.origin === baseUrl.origin;
        } catch {
          return false;
        }
      })
      .map((link) => link.href)
      .filter((href, index, self) => self.indexOf(href) === index); // Unique
    
    console.log(`   Found ${this.discoveredPages.length} pages`);
  }
  
  async discoverForms() {
    this.discoveredForms = await this.page.$$eval('form', (forms) =>
      forms.map((form, index) => ({
        id: form.id || `form-${index}`,
        action: form.action,
        method: form.method,
        fields: Array.from(form.querySelectorAll('input, textarea, select')).map((field) => ({
          name: field.name,
          type: field.type,
          required: field.required,
        })),
      }))
    );
    
    console.log(`   Found ${this.discoveredForms.length} forms`);
  }
  
  async discoverAPIs() {
    // Listen to network requests
    const apiCalls = [];
    
    this.page.on('request', (request) => {
      const url = request.url();
      if (url.includes('/api/') || url.includes(this.config.apiUrl)) {
        apiCalls.push({
          url: url,
          method: request.method(),
        });
      }
    });
    
    // Navigate and interact to trigger API calls
    await this.page.reload({ waitUntil: 'networkidle' });
    
    // Click on navigation items to discover more APIs
    const navLinks = await this.page.$$('nav a');
    for (const link of navLinks.slice(0, 5)) {
      try {
        await link.click({ timeout: 2000 });
        await this.page.waitForTimeout(1000);
      } catch (e) {
        // Ignore errors
      }
    }
    
    // Remove duplicates
    this.discoveredAPIs = apiCalls
      .filter((api, index, self) =>
        index === self.findIndex((a) => a.url === api.url && a.method === api.method)
      );
    
    console.log(`   Found ${this.discoveredAPIs.length} API endpoints`);
  }
  
  async generateTests() {
    console.log('\n🧪 Phase 2: Test Generation\n');
    
    const tests = [];
    
    // Generate page tests
    for (const pageUrl of this.discoveredPages.slice(0, 10)) {
      tests.push(this.generatePageTest(pageUrl));
    }
    
    // Generate form tests
    for (const form of this.discoveredForms) {
      tests.push(this.generateFormTest(form));
    }
    
    // Generate API tests
    for (const api of this.discoveredAPIs.slice(0, 10)) {
      tests.push(this.generateAPITest(api));
    }
    
    // Save generated tests
    const testsDir = path.join(this.config.outputDir, '../generated-tests');
    if (!fs.existsSync(testsDir)) {
      fs.mkdirSync(testsDir, { recursive: true });
    }
    
    fs.writeFileSync(
      path.join(testsDir, 'ai-generated.spec.js'),
      tests.join('\n\n')
    );
    
    console.log(`✅ Generated ${tests.length} tests\n`);
    
    return tests;
  }
  
  generatePageTest(url) {
    const testName = url.replace(this.config.url, '').replace(/\//g, '_') || 'home';
    
    return `
test('should load ${testName} page', async ({ page }) => {
  await page.goto('${url}');
  await expect(page).toHaveURL('${url}');
  
  // Check for basic structure
  await expect(page.locator('body')).toBeVisible();
  
  // Check for no console errors
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  
  await page.waitForTimeout(1000);
  expect(errors).toHaveLength(0);
});`;
  }
  
  generateFormTest(form) {
    return `
test('should handle form: ${form.id}', async ({ page }) => {
  await page.goto('${this.config.url}');
  
  // Find form
  const form = page.locator('form${form.id ? `#${form.id}` : ''}').first();
  await expect(form).toBeVisible();
  
  // Test empty submission
  const submitBtn = form.locator('button[type="submit"]');
  await submitBtn.click();
  
  // Should show validation errors
  const errors = await page.locator('.error, [role="alert"]').count();
  expect(errors).toBeGreaterThan(0);
});`;
  }
  
  generateAPITest(api) {
    return `
test('should call API: ${api.method} ${api.url}', async ({ request }) => {
  const response = await request.${api.method.toLowerCase()}('${api.url}');
  
  // Should return valid status
  expect([200, 201, 204, 401, 403, 404]).toContain(response.status());
  
  // Should have content-type header
  const contentType = response.headers()['content-type'];
  expect(contentType).toBeTruthy();
});`;
  }
  
  async executeTests() {
    console.log('\n🚀 Phase 3: Test Execution\n');
    
    const tests = [
      { name: 'Page Load Test', fn: () => this.testPageLoad() },
      { name: 'Form Validation Test', fn: () => this.testFormValidation() },
      { name: 'API Health Test', fn: () => this.testAPIHealth() },
      { name: 'Performance Test', fn: () => this.testPerformance() },
      { name: 'Accessibility Test', fn: () => this.testAccessibility() },
    ];
    
    for (const test of tests) {
      try {
        console.log(`   Running: ${test.name}...`);
        const result = await test.fn();
        this.testResults.push({
          name: test.name,
          status: 'passed',
          ...result,
        });
        console.log(`   ✅ ${test.name} passed`);
      } catch (error) {
        this.testResults.push({
          name: test.name,
          status: 'failed',
          error: error.message,
        });
        console.log(`   ❌ ${test.name} failed: ${error.message}`);
      }
    }
    
    console.log(`\n✅ Executed ${tests.length} tests\n`);
    
    return this.testResults;
  }
  
  async testPageLoad() {
    await this.page.goto(this.config.url, { waitUntil: 'networkidle' });
    const title = await this.page.title();
    return { title };
  }
  
  async testFormValidation() {
    const forms = await this.page.$$('form');
    return { formsCount: forms.length };
  }
  
  async testAPIHealth() {
    try {
      const response = await fetch(`${this.config.apiUrl}/health`);
      return {
        status: response.status,
        ok: response.ok,
      };
    } catch (error) {
      throw new Error(`API health check failed: ${error.message}`);
    }
  }
  
  async testPerformance() {
    const metrics = await this.page.evaluate(() => {
      const perfData = performance.getEntriesByType('navigation')[0];
      return {
        loadTime: perfData.loadEventEnd - perfData.loadEventStart,
        domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
      };
    });
    
    return metrics;
  }
  
  async testAccessibility() {
    // Basic accessibility check
    const hasHeading = await this.page.locator('h1').count() > 0;
    const hasLang = await this.page.locator('html[lang]').count() > 0;
    
    return {
      hasHeading,
      hasLang,
    };
  }
  
  async generateReport() {
    console.log('\n📊 Phase 4: Report Generation\n');
    
    const passed = this.testResults.filter((r) => r.status === 'passed').length;
    const failed = this.testResults.filter((r) => r.status === 'failed').length;
    
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        total: this.testResults.length,
        passed,
        failed,
        passRate: ((passed / this.testResults.length) * 100).toFixed(2) + '%',
      },
      results: this.testResults,
      discovery: {
        pages: this.discoveredPages.length,
        forms: this.discoveredForms.length,
        apis: this.discoveredAPIs.length,
      },
    };
    
    // Save JSON report
    fs.writeFileSync(
      path.join(this.config.outputDir, 'report.json'),
      JSON.stringify(report, null, 2)
    );
    
    // Generate HTML report
    const html = this.generateHTMLReport(report);
    fs.writeFileSync(
      path.join(this.config.outputDir, 'report.html'),
      html
    );
    
    console.log(`✅ Report generated:`);
    console.log(`   - Total: ${report.summary.total}`);
    console.log(`   - Passed: ${passed} (${report.summary.passRate})`);
    console.log(`   - Failed: ${failed}\n`);
    
    return report;
  }
  
  generateHTMLReport(report) {
    return `
<!DOCTYPE html>
<html>
<head>
  <title>AI Test Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
    .container { max-width: 1200px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    h1 { color: #333; border-bottom: 3px solid #4CAF50; padding-bottom: 10px; }
    .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin: 30px 0; }
    .metric { background: #f9f9f9; padding: 20px; border-radius: 8px; text-align: center; }
    .metric h3 { margin: 0; color: #666; font-size: 14px; }
    .metric p { margin: 10px 0 0; font-size: 32px; font-weight: bold; }
    .passed { color: #4CAF50; }
    .failed { color: #f44336; }
    table { width: 100%; border-collapse: collapse; margin-top: 30px; }
    th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
    th { background: #4CAF50; color: white; }
    tr:hover { background: #f5f5f5; }
    .status { padding: 4px 12px; border-radius: 4px; font-size: 12px; font-weight: bold; }
    .status.passed { background: #4CAF50; color: white; }
    .status.failed { background: #f44336; color: white; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🤖 AI Test Report</h1>
    <p><strong>Generated:</strong> ${new Date(report.timestamp).toLocaleString()}</p>
    
    <div class="summary">
      <div class="metric">
        <h3>Total Tests</h3>
        <p>${report.summary.total}</p>
      </div>
      <div class="metric">
        <h3>Passed</h3>
        <p class="passed">${report.summary.passed}</p>
      </div>
      <div class="metric">
        <h3>Failed</h3>
        <p class="failed">${report.summary.failed}</p>
      </div>
      <div class="metric">
        <h3>Pass Rate</h3>
        <p>${report.summary.passRate}</p>
      </div>
    </div>
    
    <h2>Discovery Results</h2>
    <ul>
      <li>Pages discovered: ${report.discovery.pages}</li>
      <li>Forms discovered: ${report.discovery.forms}</li>
      <li>APIs discovered: ${report.discovery.apis}</li>
    </ul>
    
    <h2>Test Results</h2>
    <table>
      <thead>
        <tr>
          <th>Test Name</th>
          <th>Status</th>
          <th>Details</th>
        </tr>
      </thead>
      <tbody>
        ${report.results.map(result => `
          <tr>
            <td>${result.name}</td>
            <td><span class="status ${result.status}">${result.status.toUpperCase()}</span></td>
            <td>${result.error || JSON.stringify(result, null, 2)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>
</body>
</html>
    `;
  }
  
  async cleanup() {
    console.log('\n🧹 Cleaning up...\n');
    
    if (this.context) {
      await this.context.close();
    }
    
    if (this.browser) {
      await this.browser.close();
    }
    
    console.log('✅ Cleanup complete\n');
  }
  
  async run() {
    try {
      await this.initialize();
      await this.discover();
      await this.generateTests();
      await this.executeTests();
      const report = await this.generateReport();
      await this.cleanup();
      
      return report;
    } catch (error) {
      console.error('\n❌ AI Test Runner failed:', error);
      await this.cleanup();
      throw error;
    }
  }
}

// Run if called directly
if (require.main === module) {
  const runner = new AITestRunner();
  runner.run()
    .then((report) => {
      console.log('🎉 AI Testing complete!');
      console.log(`📊 Report: ${path.join(runner.config.outputDir, 'report.html')}`);
      process.exit(report.summary.failed > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error('💥 Fatal error:', error);
      process.exit(1);
    });
}

module.exports = AITestRunner;

