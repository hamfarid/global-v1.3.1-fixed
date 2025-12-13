/**
 * Security Headers Best Practices Test
 *
 * Checks common HTTP security headers on the target application:
 * - Strict-Transport-Security (HSTS)
 * - Content-Security-Policy (CSP)
 * - X-Frame-Options
 * - X-Content-Type-Options
 * - Referrer-Policy
 * - Permissions-Policy / Feature-Policy
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

// Configuration
const TARGET_URL = process.argv[2] || process.env.FRONTEND_URL || 'https://localhost:5502';
const REPORT_DIR = path.join(__dirname, '../reports/comprehensive-scan');
const TIMESTAMP = new Date().toISOString().replace(/[:.]/g, '-');

if (!fs.existsSync(REPORT_DIR)) {
    fs.mkdirSync(REPORT_DIR, { recursive: true });
}

const results = {
    timestamp: new Date().toISOString(),
    targetUrl: TARGET_URL,
    headers: {},
    tests: [],
    vulnerabilities: [],
    summary: {
        total: 0,
        passed: 0,
        failed: 0,
        warnings: 0,
        score: 0
    }
};

function addResult(name, status, details, severity = 'medium', score = 0) {
    const result = {
        name,
        status,
        details,
        severity,
        score,
        timestamp: new Date().toISOString()
    };

    results.tests.push(result);
    results.summary.total += 1;
    results.summary.score += score;

    if (status === 'passed') {
        results.summary.passed += 1;
    } else if (status === 'failed') {
        results.summary.failed += 1;
    } else if (status === 'warning') {
        results.summary.warnings += 1;
    }

    const icon = status === 'passed' ? '✅' : status === 'failed' ? '❌' : '⚠️';
    console.log(`${icon} ${name}`);
    if (details) {
        console.log(`   ${details}`);
    }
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
                'User-Agent': 'Security-Test-Suite/3.0'
            },
            rejectUnauthorized: false
        };

        const req = client.request(options, (res) => {
            const headers = res.headers || {};
            resolve({ statusCode: res.statusCode, headers });
        });

        req.on('error', (err) => reject(err));
        req.end();
    });
}

function analyzeSecurityHeaders(headers) {
    results.headers = headers;

    const hsts = headers['strict-transport-security'];
    if (hsts) {
        const hasIncludeSub = /includesubdomains/i.test(hsts);
        const hasPreload = /preload/i.test(hsts);
        addResult(
            'Strict-Transport-Security (HSTS)',
            hasIncludeSub ? 'passed' : 'warning',
            hasIncludeSub
                ? 'HSTS is enabled with includeSubDomains.'
                : 'HSTS is present but missing includeSubDomains. Consider hardening the policy.',
            hasIncludeSub ? 'low' : 'medium',
            hasIncludeSub ? 15 : 10
        );
    } else {
        addResult(
            'Strict-Transport-Security (HSTS)',
            'failed',
            'HSTS header is missing. HTTPS protection may be weaker against downgrade attacks.',
            'high',
            0
        );
        results.vulnerabilities.push({
            name: 'Missing HSTS header',
            severity: 'high',
            description: 'No Strict-Transport-Security header detected.',
            recommendation: 'Enable HSTS with a strong max-age and includeSubDomains.'
        });
    }

    const csp = headers['content-security-policy'];
    if (csp) {
        addResult(
            'Content-Security-Policy (CSP)',
            'passed',
            'CSP header is present. Review policy manually for strictness.',
            'medium',
            20
        );
    } else {
        addResult(
            'Content-Security-Policy (CSP)',
            'warning',
            'CSP header is missing. Application may be more exposed to XSS and data injection.',
            'medium',
            5
        );
    }

    const xfo = headers['x-frame-options'];
    if (xfo) {
        const safe = /deny/i.test(xfo) || /sameorigin/i.test(xfo);
        addResult(
            'X-Frame-Options',
            safe ? 'passed' : 'warning',
            `X-Frame-Options is set to "${xfo}".`,
            safe ? 'low' : 'medium',
            safe ? 10 : 5
        );
    } else {
        addResult(
            'X-Frame-Options',
            'warning',
            'X-Frame-Options header is missing. Clickjacking protection may be weaker.',
            'medium',
            5
        );
    }

    const xcto = headers['x-content-type-options'];
    if (xcto && xcto.toLowerCase() === 'nosniff') {
        addResult(
            'X-Content-Type-Options',
            'passed',
            'X-Content-Type-Options is correctly set to nosniff.',
            'low',
            10
        );
    } else {
        addResult(
            'X-Content-Type-Options',
            'warning',
            'Missing or incorrect X-Content-Type-Options header. Use nosniff to prevent MIME sniffing.',
            'medium',
            5
        );
    }

    const referrer = headers['referrer-policy'];
    if (referrer) {
        addResult(
            'Referrer-Policy',
            'passed',
            `Referrer-Policy is set to "${referrer}".`,
            'low',
            10
        );
    } else {
        addResult(
            'Referrer-Policy',
            'warning',
            'Referrer-Policy header is missing. Consider adding it to reduce sensitive data leakage.',
            'low',
            5
        );
    }

    const perm = headers['permissions-policy'] || headers['feature-policy'];
    if (perm) {
        addResult(
            'Permissions-Policy / Feature-Policy',
            'passed',
            'Permissions-Policy / Feature-Policy header is present.',
            'low',
            10
        );
    } else {
        addResult(
            'Permissions-Policy / Feature-Policy',
            'warning',
            'No Permissions-Policy or Feature-Policy header detected.',
            'low',
            5
        );
    }
}

async function run() {
    console.log('\n🔐 Security Headers Best Practices Test');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Target: ${TARGET_URL}\n`);

    try {
        const response = await makeRequest(TARGET_URL);
        console.log(`HTTP status: ${response.statusCode}`);
        analyzeSecurityHeaders(response.headers || {});
    } catch (error) {
        console.error(`❌ Request failed: ${error.message}`);
        addResult('Security headers scan', 'failed', `Failed to fetch target: ${error.message}`, 'high', 0);
    }

    const maxScore = results.summary.total * 20 || 100;
    const normalized = Math.min(100, Math.round((results.summary.score / maxScore) * 100));
    results.summary.score = normalized;

    const reportPath = path.join(REPORT_DIR, `security-headers-${TIMESTAMP}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
    console.log(`\n📄 Report saved to: ${reportPath}`);
}

if (require.main === module) {
    run().catch((err) => {
        console.error('Fatal error in security headers test:', err);
        process.exit(1);
    });
}

