// 🧪 Simple Tests (No Database Required)
// Version: 1.0
// Date: 2025-11-20

const axios = require('axios');

const API_URL = 'http://localhost:1005/api';
const FRONTEND_URL = 'http://localhost:4505';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

class SimpleTester {
  constructor() {
    this.results = [];
    this.passed = 0;
    this.failed = 0;
  }

  async test(name, fn) {
    const startTime = Date.now();
    try {
      log(`\n⏳ Testing: ${name}`, 'cyan');
      await fn();
      
      const duration = Date.now() - startTime;
      log(`✅ PASSED: ${name} (${duration}ms)`, 'green');
      this.passed++;
      this.results.push({ name, status: 'passed', duration });
    } catch (error) {
      const duration = Date.now() - startTime;
      log(`❌ FAILED: ${name}`, 'red');
      log(`   Error: ${error.message}`, 'red');
      this.failed++;
      this.results.push({ name, status: 'failed', error: error.message, duration });
    }
  }

  printSummary() {
    const total = this.passed + this.failed;
    const successRate = ((this.passed / total) * 100).toFixed(2);

    log('\n' + '='.repeat(60), 'cyan');
    log('📊 Test Summary', 'cyan');
    log('='.repeat(60), 'cyan');
    log(`✅ Passed: ${this.passed}`, 'green');
    log(`❌ Failed: ${this.failed}`, 'red');
    log(`📈 Success Rate: ${successRate}%`, 'yellow');
    log(`⏱️  Total Tests: ${total}`, 'cyan');
    log('='.repeat(60), 'cyan');
  }
}

async function runBackendTests() {
  log('\n╔══════════════════════════════════════════════════════════════╗', 'magenta');
  log('║                                                              ║', 'magenta');
  log('║          🔧 Backend API Tests                                ║', 'magenta');
  log('║                                                              ║', 'magenta');
  log('╚══════════════════════════════════════════════════════════════╝', 'magenta');

  const tester = new SimpleTester();

  // Test 1: GET /api/tests
  await tester.test('GET /api/tests - Should return list of tests', async () => {
    const response = await axios.get(`${API_URL}/tests`);
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    if (!response.data.tests || !Array.isArray(response.data.tests)) {
      throw new Error('Response should contain tests array');
    }
    log(`   Found ${response.data.tests.length} tests`, 'yellow');
  });

  // Test 2: POST /api/tests/run - Valid test
  await tester.test('POST /api/tests/run - Execute test (valid)', async () => {
    const response = await axios.post(`${API_URL}/tests/run`, {
      testId: 'nuclei-basic',
      targetUrl: 'http://example.com'
    });
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    log(`   Test started: ${response.data.message || 'OK'}`, 'yellow');
  });

  // Test 3: POST /api/tests/run - Invalid test ID
  await tester.test('POST /api/tests/run - Invalid test ID', async () => {
    try {
      await axios.post(`${API_URL}/tests/run`, {
        testId: 'invalid-test-id',
        targetUrl: 'http://example.com'
      });
      throw new Error('Should have thrown an error');
    } catch (error) {
      if (error.response && (error.response.status === 400 || error.response.status === 404)) {
        log(`   Correctly rejected invalid test ID`, 'yellow');
      } else {
        throw error;
      }
    }
  });

  // Test 4: GET /api/reports
  await tester.test('GET /api/reports - Should return reports list', async () => {
    const response = await axios.get(`${API_URL}/reports`);
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    log(`   Found ${response.data.reports?.length || 0} reports`, 'yellow');
  });

  // Test 5: Response time check
  await tester.test('Response time check - Should be < 5 seconds', async () => {
    const start = Date.now();
    await axios.get(`${API_URL}/tests`);
    const duration = Date.now() - start;
    if (duration > 5000) {
      throw new Error(`Response time too slow: ${duration}ms`);
    }
    log(`   Response time: ${duration}ms`, 'yellow');
  });

  tester.printSummary();
  return tester;
}

async function runFrontendTests() {
  log('\n╔══════════════════════════════════════════════════════════════╗', 'magenta');
  log('║                                                              ║', 'magenta');
  log('║          🎭 Frontend Tests                                   ║', 'magenta');
  log('║                                                              ║', 'magenta');
  log('╚══════════════════════════════════════════════════════════════╝', 'magenta');

  const tester = new SimpleTester();

  // Test 1: Frontend is accessible
  await tester.test('Frontend is accessible', async () => {
    const response = await axios.get(FRONTEND_URL);
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    log(`   Frontend is up and running`, 'yellow');
  });

  tester.printSummary();
  return tester;
}

async function main() {
  const startTime = Date.now();

  log('\n╔══════════════════════════════════════════════════════════════╗', 'cyan');
  log('║                                                              ║', 'cyan');
  log('║          🚀 Ultimate Security Testing Dashboard              ║', 'cyan');
  log('║              Simple Test Suite (No Database)                 ║', 'cyan');
  log('║                                                              ║', 'cyan');
  log('╚══════════════════════════════════════════════════════════════╝', 'cyan');

  try {
    // Run backend tests
    const backendTester = await runBackendTests();

    // Run frontend tests
    const frontendTester = await runFrontendTests();

    // Final summary
    const totalDuration = Date.now() - startTime;
    const totalPassed = backendTester.passed + frontendTester.passed;
    const totalFailed = backendTester.failed + frontendTester.failed;
    const totalTests = totalPassed + totalFailed;
    const successRate = ((totalPassed / totalTests) * 100).toFixed(2);

    log('\n╔══════════════════════════════════════════════════════════════╗', 'green');
    log('║                                                              ║', 'green');
    log('║                  🎯 Final Summary                            ║', 'green');
    log('║                                                              ║', 'green');
    log('╚══════════════════════════════════════════════════════════════╝', 'green');

    log(`\n✅ Total Passed: ${totalPassed}`, 'green');
    log(`❌ Total Failed: ${totalFailed}`, 'red');
    log(`📊 Total Tests: ${totalTests}`, 'cyan');
    log(`📈 Success Rate: ${successRate}%`, 'yellow');
    log(`⏱️  Total Duration: ${(totalDuration / 1000).toFixed(2)}s`, 'cyan');

    // Exit with appropriate code
    process.exit(totalFailed > 0 ? 1 : 0);

  } catch (error) {
    log(`\n❌ Fatal error: ${error.message}`, 'red');
    console.error(error);
    process.exit(1);
  }
}

// Run tests
main();

