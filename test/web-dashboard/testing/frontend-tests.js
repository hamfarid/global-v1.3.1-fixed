// 🎭 Frontend UI Tests with Playwright MCP
// Version: 1.0
// Date: 2025-11-20

const { exec } = require('child_process');
const util = require('util');
const db = require('../backend/database/db');
const path = require('path');

const execPromise = util.promisify(exec);

const FRONTEND_URL = 'http://localhost:4505';
const SCREENSHOT_DIR = path.join(__dirname, 'screenshots');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m'
};

class FrontendTester {
  constructor() {
    this.results = [];
    this.passed = 0;
    this.failed = 0;
  }

  log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
  }

  async mcpCall(tool, args) {
    const argsJson = JSON.stringify(args).replace(/"/g, '\\"');
    const command = `manus-mcp-cli tool call ${tool} --server playwright --input "${argsJson}"`;
    
    try {
      const { stdout, stderr } = await execPromise(command);
      if (stderr) {
        console.error('MCP stderr:', stderr);
      }
      return JSON.parse(stdout);
    } catch (error) {
      throw new Error(`MCP call failed: ${error.message}`);
    }
  }

  async test(name, fn) {
    const startTime = Date.now();
    const testId = await db.insertPlaywrightTest({
      test_name: name,
      test_type: 'frontend',
      target: FRONTEND_URL,
      status: 'running',
      started_at: new Date().toISOString()
    });

    try {
      this.log(`\n⏳ Testing: ${name}`, 'cyan');
      await fn();
      
      const duration = Date.now() - startTime;
      await db.updatePlaywrightTest(testId, {
        status: 'passed',
        duration_ms: duration,
        assertions_passed: 1,
        assertions_failed: 0
      });

      this.log(`✅ PASSED: ${name} (${duration}ms)`, 'green');
      this.passed++;
      this.results.push({ name, status: 'passed', duration });
    } catch (error) {
      const duration = Date.now() - startTime;
      
      // Take screenshot on failure
      const screenshotPath = path.join(SCREENSHOT_DIR, `${Date.now()}-error.png`);
      try {
        await this.mcpCall('browser_take_screenshot', { filename: screenshotPath });
      } catch (e) {
        // Ignore screenshot errors
      }

      await db.updatePlaywrightTest(testId, {
        status: 'failed',
        duration_ms: duration,
        error_message: error.message,
        stack_trace: error.stack,
        screenshot_path: screenshotPath,
        assertions_passed: 0,
        assertions_failed: 1
      });

      // Insert issue
      await db.insertIssue({
        playwright_test_id: testId,
        issue_type: 'ui',
        severity: 'high',
        title: `Frontend test failed: ${name}`,
        description: error.message,
        location: FRONTEND_URL,
        screenshot_path: screenshotPath,
        status: 'open'
      });

      this.log(`❌ FAILED: ${name}`, 'red');
      this.log(`   Error: ${error.message}`, 'red');
      this.failed++;
      this.results.push({ name, status: 'failed', error: error.message, duration });
    }
  }

  async runAllTests() {
    this.log('\n╔══════════════════════════════════════════════════════════════╗', 'cyan');
    this.log('║                                                              ║', 'cyan');
    this.log('║              🎭 Frontend UI Tests Starting...               ║', 'cyan');
    this.log('║                                                              ║', 'cyan');
    this.log('╚══════════════════════════════════════════════════════════════╝', 'cyan');

    // Install browser first
    this.log('\n📦 Installing Playwright browser...', 'yellow');
    try {
      await this.mcpCall('browser_install', {});
      this.log('✅ Browser installed', 'green');
    } catch (error) {
      this.log('⚠️  Browser installation failed, continuing...', 'yellow');
    }

    // Test 1: Navigate to dashboard
    await this.test('Navigate to Dashboard', async () => {
      await this.mcpCall('browser_navigate', { url: FRONTEND_URL });
      this.log('   Navigated to dashboard', 'yellow');
    });

    // Test 2: Check page title
    await this.test('Page Title - Should contain "Security Testing"', async () => {
      const snapshot = await this.mcpCall('browser_snapshot', {});
      
      if (!snapshot || !snapshot.content) {
        throw new Error('Failed to get page snapshot');
      }

      if (!snapshot.content.includes('Security Testing') && 
          !snapshot.content.includes('الاختبارات')) {
        throw new Error('Page title not found');
      }

      this.log('   Page title verified', 'yellow');
    });

    // Test 3: Check navigation tabs
    await this.test('Navigation Tabs - Should be visible', async () => {
      const snapshot = await this.mcpCall('browser_snapshot', {});
      
      const requiredTabs = ['التحليل الأولي', 'الاختبارات', 'التقارير'];
      for (const tab of requiredTabs) {
        if (!snapshot.content.includes(tab)) {
          throw new Error(`Tab "${tab}" not found`);
        }
      }

      this.log('   All navigation tabs found', 'yellow');
    });

    // Test 4: Check URL input field
    await this.test('URL Input Field - Should be present', async () => {
      const snapshot = await this.mcpCall('browser_snapshot', {});
      
      if (!snapshot.content.includes('targetUrl') && 
          !snapshot.content.includes('أدخل عنوان URL')) {
        throw new Error('URL input field not found');
      }

      this.log('   URL input field found', 'yellow');
    });

    // Test 5: Check test categories
    await this.test('Test Categories - Should display all categories', async () => {
      // Click on Tests tab
      await this.mcpCall('browser_click', {
        element: 'Tests tab',
        ref: 'button:has-text("الاختبارات")'
      });

      const snapshot = await this.mcpCall('browser_snapshot', {});
      
      const requiredCategories = ['Nuclei', 'OWASP ZAP', 'Nmap'];
      for (const category of requiredCategories) {
        if (!snapshot.content.includes(category)) {
          throw new Error(`Category "${category}" not found`);
        }
      }

      this.log('   All test categories found', 'yellow');
    });

    // Test 6: Check run buttons
    await this.test('Run Buttons - Should be present', async () => {
      const snapshot = await this.mcpCall('browser_snapshot', {});
      
      if (!snapshot.content.includes('تشغيل المجموعة') && 
          !snapshot.content.includes('تشغيل')) {
        throw new Error('Run buttons not found');
      }

      this.log('   Run buttons found', 'yellow');
    });

    // Test 7: Take screenshot
    await this.test('Screenshot - Should capture page', async () => {
      const screenshotPath = path.join(SCREENSHOT_DIR, `dashboard-${Date.now()}.png`);
      await this.mcpCall('browser_take_screenshot', { 
        filename: screenshotPath,
        fullPage: true
      });

      this.log(`   Screenshot saved: ${screenshotPath}`, 'yellow');
    });

    this.printSummary();
  }

  printSummary() {
    this.log('\n╔══════════════════════════════════════════════════════════════╗', 'cyan');
    this.log('║                                                              ║', 'cyan');
    this.log('║                    📊 Test Summary                           ║', 'cyan');
    this.log('║                                                              ║', 'cyan');
    this.log('╚══════════════════════════════════════════════════════════════╝', 'cyan');

    this.log(`\n✅ Passed: ${this.passed}`, 'green');
    this.log(`❌ Failed: ${this.failed}`, 'red');
    this.log(`📊 Total: ${this.passed + this.failed}`, 'cyan');
    
    const successRate = ((this.passed / (this.passed + this.failed)) * 100).toFixed(2);
    this.log(`📈 Success Rate: ${successRate}%`, 'yellow');
  }
}

// Continue in next section...
module.exports = FrontendTester;

