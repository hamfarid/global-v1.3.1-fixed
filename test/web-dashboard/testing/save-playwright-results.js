// Save Playwright Results to Database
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

async function saveResults() {
  log('\n╔══════════════════════════════════════════════════════════════╗', 'cyan');
  log('║                                                              ║', 'cyan');
  log('║          💾 حفظ نتائج Playwright                             ║', 'cyan');
  log('║                                                              ║', 'cyan');
  log('╚══════════════════════════════════════════════════════════════╝', 'cyan');

  // Read Playwright results
  const resultsPath = path.join(__dirname, 'playwright-results.json');
  
  if (!fs.existsSync(resultsPath)) {
    log('\n❌ ملف النتائج غير موجود!', 'red');
    log('   الرجاء تشغيل: npx playwright test', 'yellow');
    return;
  }

  const results = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
  
  // Calculate statistics
  const stats = {
    total: results.suites.reduce((sum, suite) => 
      sum + suite.specs.reduce((s, spec) => s + spec.tests.length, 0), 0),
    passed: 0,
    failed: 0,
    skipped: 0,
    duration: 0
  };

  results.suites.forEach(suite => {
    suite.specs.forEach(spec => {
      spec.tests.forEach(test => {
        test.results.forEach(result => {
          if (result.status === 'passed') stats.passed++;
          else if (result.status === 'failed') stats.failed++;
          else if (result.status === 'skipped') stats.skipped++;
          stats.duration += result.duration || 0;
        });
      });
    });
  });

  const successRate = ((stats.passed / stats.total) * 100).toFixed(2);

  // Display results
  log('\n📊 نتائج الاختبارات:', 'cyan');
  log('═'.repeat(60), 'cyan');
  log(`✅ نجح: ${stats.passed}`, 'green');
  log(`❌ فشل: ${stats.failed}`, 'red');
  log(`⏭️  تم تخطيه: ${stats.skipped}`, 'yellow');
  log(`📊 المجموع: ${stats.total}`, 'cyan');
  log(`📈 معدل النجاح: ${successRate}%`, 'yellow');
  log(`⏱️  الوقت: ${(stats.duration / 1000).toFixed(2)}s`, 'cyan');
  log('═'.repeat(60), 'cyan');

  // Save summary report
  const reportPath = path.join(__dirname, 'reports', `playwright-report-${Date.now()}.md`);
  const reportDir = path.dirname(reportPath);
  
  if (!fs.existsSync(reportDir)) {
    fs.mkdirSync(reportDir, { recursive: true });
  }

  const report = `# 🎭 Playwright Test Report

**التاريخ:** ${new Date().toISOString()}  
**الإصدار:** 1.0

---

## 📊 الإحصائيات

| المقياس | القيمة |
|---------|--------|
| **✅ نجح** | ${stats.passed} |
| **❌ فشل** | ${stats.failed} |
| **⏭️ تم تخطيه** | ${stats.skipped} |
| **📊 المجموع** | ${stats.total} |
| **📈 معدل النجاح** | ${successRate}% |
| **⏱️ الوقت** | ${(stats.duration / 1000).toFixed(2)}s |

---

## ✅ الاختبارات الناجحة (${stats.passed})

${results.suites.map(suite => 
  suite.specs.map(spec => 
    spec.tests.map(test => 
      test.results.filter(r => r.status === 'passed').map(result => 
        `- ✅ ${spec.title} (${result.duration}ms)`
      ).join('\n')
    ).join('\n')
  ).join('\n')
).join('\n')}

---

## ❌ الاختبارات الفاشلة (${stats.failed})

${results.suites.map(suite => 
  suite.specs.map(spec => 
    spec.tests.map(test => 
      test.results.filter(r => r.status === 'failed').map(result => 
        `- ❌ ${spec.title}\n  - **الخطأ:** ${result.error?.message || 'Unknown error'}\n  - **الوقت:** ${result.duration}ms`
      ).join('\n')
    ).join('\n')
  ).join('\n')
).join('\n')}

---

## 🎯 الخلاصة

**الحالة:** ${stats.failed === 0 ? '✅ نجح بالكامل' : `⚠️ ${stats.failed} اختبار فشل`}  
**معدل النجاح:** ${successRate}%  
**التوصية:** ${stats.failed > 0 ? 'راجع الاختبارات الفاشلة وأصلحها' : 'ممتاز! جميع الاختبارات نجحت'}

---

**تم إنشاء التقرير:** ${new Date().toLocaleString('ar-EG')}
`;

  fs.writeFileSync(reportPath, report);
  
  log(`\n✅ تم حفظ التقرير في:`, 'green');
  log(`   ${reportPath}`, 'white');

  // Create summary for console
  log('\n🎯 الخلاصة:', 'magenta');
  if (stats.failed === 0) {
    log('   ✅ جميع الاختبارات نجحت!', 'green');
  } else {
    log(`   ⚠️  ${stats.failed} اختبار فشل`, 'yellow');
    log('   راجع التقرير للتفاصيل', 'yellow');
  }

  return stats;
}

// Run
saveResults().catch(console.error);

