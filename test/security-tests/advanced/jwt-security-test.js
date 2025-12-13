#!/usr/bin/env node

/**
 * JWT Security Best Practices Test
 *
 * يختبر الـ JWT إن وجدت في الـ Cookies أو الهيدر:
 * - بنية الـ JWT (header.payload.signature)
 * - نوع الخوارزمية (alg)
 * - وجود exp / iat
 * - مدة صلاحية التوكن (تحذير لو طويلة جدًا)
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

const TARGET_URL = process.argv[2] || process.env.FRONTEND_URL || 'https://localhost:5502';
const REPORT_DIR = path.join(__dirname, '../reports/comprehensive-scan');
const TIMESTAMP = new Date().toISOString().replace(/[:.]/g, '-');

if (!fs.existsSync(REPORT_DIR)) {
  fs.mkdirSync(REPORT_DIR, { recursive: true });
}

const results = {
  timestamp: new Date().toISOString(),
  targetUrl: TARGET_URL,
  tokens: [],
  tests: [],
  summary: { total: 0, passed: 0, failed: 0, warnings: 0, score: 0 },
};

function addResult(name, status, details, severity = 'medium', score = 0) {
  const result = { name, status, details, severity, score, timestamp: new Date().toISOString() };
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

function makeRequest(url) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const isHttps = parsed.protocol === 'https:';
    const client = isHttps ? https : http;

    const options = {
      hostname: parsed.hostname,
      port: parsed.port || (isHttps ? 443 : 80),
      path: parsed.pathname + parsed.search,
      method: 'GET',
      headers: {
        'User-Agent': 'Security-Test-Suite/3.0',
      },
      rejectUnauthorized: false,
    };

    const req = client.request(options, (res) => {
      const headers = res.headers || {};
      resolve({ statusCode: res.statusCode, headers });
    });

    req.on('error', (err) => reject(err));
    req.end();
  });
}

function base64UrlDecode(segment) {
  try {
    let s = segment.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4 !== 0) {
      s += '=';
    }
    const json = Buffer.from(s, 'base64').toString('utf8');
    return JSON.parse(json);
  } catch (err) {
    return null;
  }
}

function analyzeJwt(token, source) {
  const parts = token.split('.');
  if (parts.length !== 3) {
    addResult('JWT Structure', 'failed', `توكن غير صالح من ${source} (البنية غير صحيحة)`, 'high');
    return;
  }

  const header = base64UrlDecode(parts[0]);
  const payload = base64UrlDecode(parts[1]);

  if (!header || !payload) {
    addResult('JWT Decoding', 'failed', `فشل فك تشفير JWT من ${source}`, 'high');
    return;
  }

  results.tokens.push({ source, header, payload });

  // 1) Algorithm check
  const alg = header.alg || 'none';
  if (alg === 'none') {
    addResult('JWT Algorithm', 'failed', 'alg=none مستخدم في JWT - هذا غير آمن للغاية', 'critical');
  } else {
    addResult('JWT Algorithm', 'passed', `الخوارزمية المستخدمة: ${alg}`, 'medium', 10);
  }

  // 2) exp / iat
  const now = Math.floor(Date.now() / 1000);
  if (!payload.exp) {
    addResult('JWT Expiration', 'warning', 'حقل exp غير موجود في الـ JWT', 'medium', 5);
  } else {
    const ttl = payload.exp - now;
    const hours = Math.round(ttl / 3600);
    if (ttl <= 0) {
      addResult('JWT Expiration', 'warning', 'الـ JWT منتهي الصلاحية بالفعل', 'medium');
    } else if (hours > 24 * 30) {
      addResult(
        'JWT Expiration',
        'warning',
        `مدة صلاحية الـ JWT طويلة جدًا (~${hours} ساعة) - راجع سياسة الأعمار`,
        'medium',
        5,
      );
    } else {
      addResult('JWT Expiration', 'passed', `صلاحية الـ JWT ضمن نطاق معقول (~${hours} ساعة)`, 'low', 10);
    }
  }

  if (!payload.iat) {
    addResult('JWT Issued At (iat)', 'warning', 'حقل iat غير موجود في الـ JWT', 'low', 5);
  }
}

(async () => {
  console.log('\n╔══════════════════════════════════════════════════════╗');
  console.log('║           🔐 JWT SECURITY BEST PRACTICES TEST        ║');
  console.log('╚══════════════════════════════════════════════════════╝\n');
  console.log(`Target: ${TARGET_URL}\n`);

  try {
    const { headers } = await makeRequest(TARGET_URL);
    const cookies = headers['set-cookie'] || [];

    const jwtRegex = /eyJ[^;\s]+\.[^;\s]+\.[^;\s]+/;
    let found = 0;

    for (const cookie of cookies) {
      const match = cookie.match(jwtRegex);
      if (match) {
        found += 1;
        analyzeJwt(match[0], 'Set-Cookie');
      }
    }

    if (found === 0) {
      addResult('JWT Presence', 'warning', 'لم يتم العثور على أي JWT في الـ Cookies. قد لا يستخدم التطبيق JWT، وهذا ليس خطأ بالضرورة.', 'low');
    } else {
      addResult('JWT Presence', 'passed', `تم العثور على ${found} JWT في الـ Cookies`, 'low', 5);
    }
  } catch (err) {
    addResult('JWT Test Error', 'failed', `فشل الاتصال بالهدف: ${err.message}`, 'high');
  }

  const jsonPath = path.join(REPORT_DIR, `jwt-security-${TIMESTAMP}.json`);
  fs.writeFileSync(jsonPath, JSON.stringify(results, null, 2), 'utf8');
  console.log(`\n📁 تم حفظ تقرير JSON في: ${jsonPath}\n`);
})();

