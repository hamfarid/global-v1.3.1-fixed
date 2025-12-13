// 🚀 Run All Tests - Backend + Frontend
// Version: 1.0
// Date: 2025-11-20

const BackendTester = require('./backend-tests');
const FrontendTester = require('./frontend-tests');
const db = require('../backend/database/db');
const fs = require('fs');
const path = require('path');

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

async function createDirectories() {
  const dirs = [
    path.join(__dirname, 'screenshots'),
    path.join(__dirname, 'reports'),
    path.join(__dirname, '../backend/database')
  ];

  for (const dir of dirs) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      log(`✅ Created directory: ${dir}`, 'green');
    }
  }
}

async function generateReport(backendResults, frontendResults, issues) {
  const reportPath = path.join(__dirname, 'reports', `test-report-${Date.now()}.md`);
  
  const totalPassed = backendResults.passed + frontendResults.passed;
  const totalFailed = backendResults.failed + frontendResults.failed;
  const totalTests = totalPassed + totalFailed;
  const successRate = ((totalPassed / totalTests) * 100).toFixed(2);

  const report = `# 🧪 Test Report

**Date:** ${new Date().toISOString()}  
**Version:** 1.0

---

## 📊 Summary

| Metric | Value |
|--------|-------|
| **Total Tests** | ${totalTests} |
| **Passed** | ${totalPassed} ✅ |
| **Failed** | ${totalFailed} ❌ |
| **Success Rate** | ${successRate}% |

---

## 🔧 Backend Tests

| Metric | Value |
|--------|-------|
| **Total** | ${backendResults.passed + backendResults.failed} |
| **Passed** | ${backendResults.passed} ✅ |
| **Failed** | ${backendResults.failed} ❌ |
| **Success Rate** | ${((backendResults.passed / (backendResults.passed + backendResults.failed)) * 100).toFixed(2)}% |

### Results:

${backendResults.results.map(r => `- ${r.status === 'passed' ? '✅' : '❌'} ${r.name} (${r.duration}ms)`).join('\n')}

---

## 🎭 Frontend Tests

| Metric | Value |
|--------|-------|
| **Total** | ${frontendResults.passed + frontendResults.failed} |
| **Passed** | ${frontendResults.passed} ✅ |
| **Failed** | ${frontendResults.failed} ❌ |
| **Success Rate** | ${((frontendResults.passed / (frontendResults.passed + frontendResults.failed)) * 100).toFixed(2)}% |

### Results:

${frontendResults.results.map(r => `- ${r.status === 'passed' ? '✅' : '❌'} ${r.name} (${r.duration}ms)`).join('\n')}

---

## 🐛 Issues Found

**Total Issues:** ${issues.length}

${issues.length > 0 ? issues.map(issue => `
### ${issue.severity.toUpperCase()}: ${issue.title}

- **Type:** ${issue.issue_type}
- **Severity:** ${issue.severity}
- **Location:** ${issue.location}
- **Description:** ${issue.description}
- **Status:** ${issue.status}
${issue.screenshot_path ? `- **Screenshot:** ${issue.screenshot_path}` : ''}
`).join('\n') : '*No issues found* ✅'}

---

## 📈 Recommendations

${totalFailed > 0 ? `
### Critical Actions Required:

1. **Fix Failed Tests:** ${totalFailed} tests are failing
2. **Review Issues:** ${issues.length} issues need attention
3. **Improve Success Rate:** Current rate is ${successRate}%, target is 95%+
` : `
### All Tests Passing! 🎉

- ✅ All ${totalTests} tests passed successfully
- ✅ No critical issues found
- ✅ Success rate: ${successRate}%

**Next Steps:**
1. Monitor for regressions
2. Add more test coverage
3. Optimize performance
`}

---

**Report Generated:** ${new Date().toLocaleString()}
`;

  fs.writeFileSync(reportPath, report);
  log(`\n📄 Report saved: ${reportPath}`, 'green');
  
  return reportPath;
}

async function main() {
  const startTime = Date.now();

  log('\n╔══════════════════════════════════════════════════════════════╗', 'magenta');
  log('║                                                              ║', 'magenta');
  log('║          🚀 Ultimate Security Testing Dashboard              ║', 'magenta');
  log('║              Comprehensive Test Suite                        ║', 'magenta');
  log('║                                                              ║', 'magenta');
  log('╚══════════════════════════════════════════════════════════════╝', 'magenta');

  try {
    // Create directories
    log('\n📁 Creating directories...', 'cyan');
    await createDirectories();

    // Initialize database
    log('\n🗄️  Initializing database...', 'cyan');
    await db.initDatabase();

    // Run backend tests
    log('\n🔧 Running Backend Tests...', 'cyan');
    const backendTester = new BackendTester();
    await backendTester.runAllTests();

    // Run frontend tests
    log('\n🎭 Running Frontend Tests...', 'cyan');
    const frontendTester = new FrontendTester();
    await frontendTester.runAllTests();

    // Get issues from database
    log('\n🐛 Retrieving issues...', 'cyan');
    const issues = await db.getOpenIssues();

    // Generate report
    log('\n📄 Generating report...', 'cyan');
    const reportPath = await generateReport(
      backendTester,
      frontendTester,
      issues
    );

    // Print final summary
    const totalDuration = Date.now() - startTime;
    const totalPassed = backendTester.passed + frontendTester.passed;
    const totalFailed = backendTester.failed + frontendTester.failed;
    const successRate = ((totalPassed / (totalPassed + totalFailed)) * 100).toFixed(2);

    log('\n╔══════════════════════════════════════════════════════════════╗', 'magenta');
    log('║                                                              ║', 'magenta');
    log('║                  🎯 Final Summary                            ║', 'magenta');
    log('║                                                              ║', 'magenta');
    log('╚══════════════════════════════════════════════════════════════╝', 'magenta');

    log(`\n✅ Total Passed: ${totalPassed}`, 'green');
    log(`❌ Total Failed: ${totalFailed}`, 'red');
    log(`📊 Total Tests: ${totalPassed + totalFailed}`, 'cyan');
    log(`📈 Success Rate: ${successRate}%`, 'yellow');
    log(`⏱️  Total Duration: ${(totalDuration / 1000).toFixed(2)}s`, 'cyan');
    log(`🐛 Issues Found: ${issues.length}`, issues.length > 0 ? 'red' : 'green');
    log(`📄 Report: ${reportPath}`, 'cyan');

    // Close database
    await db.closeDatabase();

    // Exit with appropriate code
    process.exit(totalFailed > 0 ? 1 : 0);

  } catch (error) {
    log(`\n❌ Fatal error: ${error.message}`, 'red');
    console.error(error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { main };

