// 🧪 Backend API Tests
// Version: 1.0
// Date: 2025-11-20

const axios = require('axios');
// Database integration disabled for now - tests run independently
// const db = require('../backend/database/db');

const API_URL = 'http://localhost:1005/api';
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m'
};

class BackendTester {
  constructor() {
    this.results = [];
    this.passed = 0;
    this.failed = 0;
  }

  log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
  }

  async test(name, fn) {
    const startTime = Date.now();
    const testId = await db.insertPlaywrightTest({
      test_name: name,
      test_type: 'backend',
      target: API_URL,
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
      await db.updatePlaywrightTest(testId, {
        status: 'failed',
        duration_ms: duration,
        error_message: error.message,
        stack_trace: error.stack,
        assertions_passed: 0,
        assertions_failed: 1
      });

      // Insert issue
      await db.insertIssue({
        playwright_test_id: testId,
        issue_type: 'api',
        severity: 'high',
        title: `Backend test failed: ${name}`,
        description: error.message,
        location: API_URL,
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
    this.log('║              🧪 Backend API Tests Starting...               ║', 'cyan');
    this.log('║                                                              ║', 'cyan');
    this.log('╚══════════════════════════════════════════════════════════════╝', 'cyan');

    // Test 1: GET /api/tests
    await this.test('GET /api/tests - Should return list of tests', async () => {
      const response = await axios.get(`${API_URL}/tests`);
      
      if (response.status !== 200) {
        throw new Error(`Expected status 200, got ${response.status}`);
      }

      if (!response.data.tests || !Array.isArray(response.data.tests)) {
        throw new Error('Response should contain tests array');
      }

      if (response.data.tests.length === 0) {
        throw new Error('Tests array should not be empty');
      }

      this.log(`   Found ${response.data.tests.length} tests`, 'yellow');
    });

    // Test 2: POST /api/tests/run - Valid test
    await this.test('POST /api/tests/run - Should execute test', async () => {
      const response = await axios.post(`${API_URL}/tests/run`, {
        testId: 'csrf-test',
        targetUrl: 'http://localhost:4505'
      });

      if (response.status !== 200) {
        throw new Error(`Expected status 200, got ${response.status}`);
      }

      if (!response.data.hasOwnProperty('success')) {
        throw new Error('Response should contain success property');
      }
    });

    // Test 3: POST /api/tests/run - Invalid test ID
    await this.test('POST /api/tests/run - Should handle invalid test ID', async () => {
      try {
        await axios.post(`${API_URL}/tests/run`, {
          testId: 'invalid-test-id',
          targetUrl: 'http://localhost:4505'
        });
        throw new Error('Should have thrown an error');
      } catch (error) {
        if (error.response && error.response.status === 404) {
          // Expected error
          return;
        }
        throw error;
      }
    });

    // Test 4: POST /api/tests/run - Missing parameters
    await this.test('POST /api/tests/run - Should handle missing parameters', async () => {
      try {
        await axios.post(`${API_URL}/tests/run`, {});
        throw new Error('Should have thrown an error');
      } catch (error) {
        if (error.response && error.response.status === 400) {
          // Expected error
          return;
        }
        throw error;
      }
    });

    // Test 5: GET /api/reports
    await this.test('GET /api/reports - Should return reports', async () => {
      const response = await axios.get(`${API_URL}/reports`);
      
      if (response.status !== 200) {
        throw new Error(`Expected status 200, got ${response.status}`);
      }

      if (!response.data.reports || !Array.isArray(response.data.reports)) {
        throw new Error('Response should contain reports array');
      }
    });

    // Test 6: Response time check
    await this.test('API Response Time - Should be < 5 seconds', async () => {
      const startTime = Date.now();
      await axios.get(`${API_URL}/tests`);
      const duration = Date.now() - startTime;

      if (duration > 5000) {
        throw new Error(`Response time ${duration}ms exceeds 5000ms`);
      }

      this.log(`   Response time: ${duration}ms`, 'yellow');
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

// Run tests
async function main() {
  try {
    // Initialize database
    await db.initDatabase();

    // Run tests
    const tester = new BackendTester();
    await tester.runAllTests();

    // Close database
    await db.closeDatabase();

    process.exit(tester.failed > 0 ? 1 : 0);
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = BackendTester;

