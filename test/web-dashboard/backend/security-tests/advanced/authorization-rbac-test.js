/**
 * Authorization & RBAC Test
 *
 * الهدف: اكتشاف نقاط ضعف في تفويض الصلاحيات (Authorization)
 * - الوصول إلى مسارات إدارية بدون تسجيل دخول
 * - الوصول إلى موارد مستخدمين آخرين (IDOR)
 * - غياب التحقق من الدور / الصلاحيات
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

// الإعدادات
const TARGET_URL = process.argv[2] || process.env.FRONTEND_URL || 'https://localhost:5502';
const BACKEND_URL = process.env.BACKEND_URL || TARGET_URL;
const REPORT_DIR = path.join(__dirname, '../reports/comprehensive-scan');
const TIMESTAMP = new Date().toISOString().replace(/[:.]/g, '-');

if (!fs.existsSync(REPORT_DIR)) {
  fs.mkdirSync(REPORT_DIR, { recursive: true });
}

const results = {
  timestamp: new Date().toISOString(),
  targetUrl: TARGET_URL,
  backendUrl: BACKEND_URL,
  tests: [],
  vulnerabilities: [],
  summary: {
    total: 0,
    passed: 0,
    failed: 0,
    warnings: 0,
    score: 0,
  },
};

function addResult(name, status, details, severity = 'medium', score = 0) {
  const result = {
    name,
    status,
    details,
    severity,
    score,
    timestamp: new Date().toISOString(),
  };

  results.tests.push(result);
  results.summary.total += 1;
  results.summary.score += score;

  if (status === 'passed') results.summary.passed += 1;
  else if (status === 'failed') results.summary.failed += 1;
  else if (status === 'warning') results.summary.warnings += 1;

  const icon = status === 'passed' ? '✅' : status === 'failed' ? '❌' : '⚠️';
  console.log(`${icon} ${name}`);
  if (details) console.log(`   ${details}`);
}

function makeRequest(url, method = 'GET', headers = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const isHttps = parsed.protocol === 'https:';
    const client = isHttps ? https : http;

    const options = {
      hostname: parsed.hostname,
      port: parsed.port || (isHttps ? 443 : 80),
      path: parsed.pathname + parsed.search,
      method,
      headers: {
        'User-Agent': 'Security-Test-Suite/3.0',
        ...headers,
      },
      rejectUnauthorized: false,
    };

    const req = client.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        resolve({ statusCode: res.statusCode, headers: res.headers, body });
      });
    });

    req.on('error', (err) => reject(err));
    req.end();
  });
}

async function testAdminEndpoints() {
  console.log('\n🔍 Test 1: Unauthenticated access to admin endpoints');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const adminPaths = [
    '/api/admin',
    '/api/admin/users',
    '/api/admin/settings',
    '/admin',
  ];

  let exposedEndpoints = [];

  for (const p of adminPaths) {
    try {
      const url = new URL(p, BACKEND_URL).href;
      const res = await makeRequest(url, 'GET');

      if (res.statusCode === 200) {
        exposedEndpoints.push({ path: p, status: res.statusCode });
        console.log(`   ❌ ${p} متاح بدون تسجيل دخول (200)`);
      } else if ([401, 403].includes(res.statusCode)) {
        console.log(`   ✅ ${p} محمي (${res.statusCode})`);
      } else {
        console.log(`   ℹ️ ${p} أعاد كود ${res.statusCode}`);
      }
    } catch (err) {
      console.log(`   ⚠️ فشل الوصول إلى ${p}: ${err.message}`);
    }
  }

  if (exposedEndpoints.length > 0) {
    addResult(
      'Admin endpoints protection',
      'failed',
      `بعض المسارات الإدارية متاحة بدون تفويض: ${exposedEndpoints
        .map((e) => e.path)
        .join(', ')}`,
      'high',
      0,
    );
    results.vulnerabilities.push({
      name: 'Unprotected admin endpoints',
      severity: 'high',
      description:
        'مسارات إدارية يمكن الوصول لها بدون تسجيل دخول أو صلاحيات مناسبة.',
      recommendation:
        'تأكد من حماية جميع المسارات الإدارية بجدار تفويض (Authorization middleware / RBAC).',
    });
  } else {
    addResult(
      'Admin endpoints protection',
      'passed',
      'لم يتم العثور على مسارات إدارية متاحة بدون تفويض واضح.',
      'low',
      20,
    );
  }
}

async function testIDORPatterns() {
  console.log('\n🔍 Test 2: Basic IDOR patterns (user resources)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const paths = [
    '/api/users/1',
    '/api/users/2',
    '/api/profile/1',
    '/api/profile/2',
  ];

  let suspicious = [];

  for (const p of paths) {
    try {
      const url = new URL(p, BACKEND_URL).href;
      const res = await makeRequest(url, 'GET');

      if (res.statusCode === 200) {
        suspicious.push(p);
        console.log(`   ⚠️ ${p} يرجع 200 بدون أي توكن / جلسة`);
      } else if ([401, 403, 404].includes(res.statusCode)) {
        console.log(`   ✅ ${p} محمي أو غير موجود (${res.statusCode})`);
      } else {
        console.log(`   ℹ️ ${p} أعاد ${res.statusCode}`);
      }
    } catch (err) {
      console.log(`   ⚠️ فشل الوصول إلى ${p}: ${err.message}`);
    }
  }

  if (suspicious.length > 0) {
    addResult(
      'IDOR basic patterns',
      'warning',
      `مسارات قد تشير إلى مشكلة IDOR محتملة: ${suspicious.join(', ')}`,
      'medium',
      10,
    );
    results.vulnerabilities.push({
      name: 'Potential IDOR patterns',
      severity: 'medium',
      description:
        'تم إرجاع 200 من مسارات موارد مستخدمين بدون أي توكن / جلسة. قد يكون سلوك التطبيق مقبولاً أو ثغرة IDOR.',
      recommendation:
        'تأكد من أن كل الموارد الحساسة مربوطة بهوية المستخدم والصلاحيات، وليس فقط برقم الـ ID.',
    });
  } else {
    addResult(
      'IDOR basic patterns',
      'passed',
      'لم يتم ملاحظة ردود مريبة لمسارات المستخدمين الأساسية بدون توثيق.',
      'low',
      15,
    );
  }
}

async function run() {
  console.log('\n🛡️ Authorization & RBAC Test');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`Target: ${TARGET_URL}`);
  console.log(`Backend: ${BACKEND_URL}\n`);

  await testAdminEndpoints();
  await testIDORPatterns();

  const maxScore = results.summary.total * 20 || 100;
  const normalized = Math.min(100, Math.round((results.summary.score / maxScore) * 100));
  results.summary.score = normalized;

  const reportPath = path.join(REPORT_DIR, `authorization-rbac-${TIMESTAMP}.json`);
  fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
  console.log(`\n📄 Report saved to: ${reportPath}`);
}

if (require.main === module) {
  run().catch((err) => {
    console.error('Fatal error in authorization test:', err);
    process.exit(1);
  });
}

