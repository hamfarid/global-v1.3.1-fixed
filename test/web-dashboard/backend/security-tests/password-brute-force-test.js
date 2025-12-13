/**
 * Password Brute Force & Dictionary Attack Test
 * 
 * Tests for brute force protection mechanisms and weak password policies.
 * Simulates password cracking attempts to identify vulnerabilities.
 * 
 * Based on OWASP Testing Guide and MITRE ATT&CK T1110
 * https://attack.mitre.org/techniques/T1110/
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

// Ensure report directory exists
if (!fs.existsSync(REPORT_DIR)) {
    fs.mkdirSync(REPORT_DIR, { recursive: true });
}

// Test results
const results = {
    timestamp: new Date().toISOString(),
    targetUrl: TARGET_URL,
    tests: [],
    vulnerabilities: [],
    attempts: {
        total: 0,
        successful: 0,
        failed: 0,
        blocked: 0
    },
    summary: {
        total: 0,
        passed: 0,
        failed: 0,
        warnings: 0,
        score: 0
    }
};

// Common weak passwords (top 20)
const WEAK_PASSWORDS = [
    '123456',
    'password',
    '12345678',
    'qwerty',
    '123456789',
    '12345',
    '1234',
    '111111',
    '1234567',
    'dragon',
    '123123',
    'baseball',
    'iloveyou',
    'trustno1',
    '1234567890',
    'sunshine',
    'master',
    'welcome',
    'shadow',
    'ashley'
];

// Test username
const TEST_USERNAME = 'testuser';

// Helper function to add test result
function addResult(testName, status, details, severity = 'medium', score = 0) {
    const result = {
        name: testName,
        status,
        details,
        severity,
        score,
        timestamp: new Date().toISOString()
    };
    
    results.tests.push(result);
    results.summary.total++;
    results.summary.score += score;
    
    if (status === 'passed') {
        results.summary.passed++;
    } else if (status === 'failed') {
        results.summary.failed++;
    } else if (status === 'warning') {
        results.summary.warnings++;
    }
    
    const icon = status === 'passed' ? '✅' : status === 'failed' ? '❌' : '⚠️';
    console.log(`${icon} ${testName}`);
    if (details) {
        console.log(`   ${details}`);
    }
}

/**
 * Make HTTP/HTTPS request
 */
function makeRequest(url, method = 'POST', data = null, headers = {}) {
    return new Promise((resolve) => {
        try {
            const parsedUrl = new URL(url);
            const isHttps = parsedUrl.protocol === 'https:';
            const client = isHttps ? https : http;
            
            const options = {
                hostname: parsedUrl.hostname,
                port: parsedUrl.port || (isHttps ? 443 : 80),
                path: parsedUrl.pathname + parsedUrl.search,
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'User-Agent': 'Security-Test-Suite/3.0',
                    ...headers
                },
                rejectUnauthorized: false,
                timeout: 30000 // 30 seconds
            };
            
            if (data) {
                const postData = JSON.stringify(data);
                options.headers['Content-Length'] = Buffer.byteLength(postData);
            }
            
            const req = client.request(options, (res) => {
                let body = '';
                
                res.on('data', (chunk) => {
                    body += chunk;
                });
                
                res.on('end', () => {
                    resolve({
                        statusCode: res.statusCode,
                        headers: res.headers,
                        body: body
                    });
                });
            });
            
            req.on('error', (error) => {
                // Return error response instead of rejecting
                resolve({
                    statusCode: 0,
                    headers: {},
                    body: '',
                    error: error.message,
                    skipped: true
                });
            });
            
            req.on('timeout', () => {
                req.destroy();
                resolve({
                    statusCode: 0,
                    headers: {},
                    body: '',
                    error: 'Request timeout',
                    skipped: true
                });
            });
            
            if (data) {
                req.write(JSON.stringify(data));
            }
            
            req.end();
        } catch (error) {
            resolve({
                statusCode: 0,
                headers: {},
                body: '',
                error: error.message,
                skipped: true
            });
        }
    });
}

/**
 * Sleep helper
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Test 1: Rate Limiting Check
 * Tests if the application has rate limiting on login attempts
 */
async function testRateLimiting() {
    console.log('\n🔒 Test 1: Rate Limiting Check');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const loginEndpoint = `${TARGET_URL}/api/auth/login`;
    const attemptCount = 10;
    let blockedCount = 0;
    let successCount = 0;
    
    console.log(`   Attempting ${attemptCount} rapid login attempts...`);
    
    try {
        for (let i = 0; i < attemptCount; i++) {
            try {
                const response = await makeRequest(loginEndpoint, 'POST', {
                    username: TEST_USERNAME,
                    password: `wrongpassword${i}`
                });
                
                results.attempts.total++;
                
                if (response.statusCode === 429 || response.statusCode === 403) {
                    blockedCount++;
                    results.attempts.blocked++;
                    console.log(`   Attempt ${i + 1}: Blocked (${response.statusCode})`);
                } else if (response.statusCode === 200) {
                    successCount++;
                    results.attempts.successful++;
                    console.log(`   Attempt ${i + 1}: Success (${response.statusCode})`);
                } else {
                    results.attempts.failed++;
                    console.log(`   Attempt ${i + 1}: Failed (${response.statusCode})`);
                }
                
                // Small delay to avoid overwhelming the server
                await sleep(100);
                
            } catch (error) {
                console.log(`   Attempt ${i + 1}: Error - ${error.message}`);
            }
        }
        
        console.log(`\n   Results: ${blockedCount} blocked, ${successCount} successful, ${attemptCount - blockedCount - successCount} failed`);
        
        if (blockedCount === 0) {
            addResult(
                'Rate Limiting',
                'failed',
                `No rate limiting detected after ${attemptCount} attempts. Vulnerable to brute force.`,
                'critical',
                0
            );
            results.vulnerabilities.push({
                name: 'Missing Rate Limiting',
                severity: 'critical',
                description: `Application allows unlimited login attempts without rate limiting.`,
                recommendation: 'Implement rate limiting: 5 attempts per 15 minutes per IP/username.'
            });
        } else if (blockedCount < attemptCount / 2) {
            addResult(
                'Rate Limiting',
                'warning',
                `Weak rate limiting detected (${blockedCount}/${attemptCount} blocked).`,
                'high',
                5
            );
        } else {
            addResult(
                'Rate Limiting',
                'passed',
                `Strong rate limiting detected (${blockedCount}/${attemptCount} blocked).`,
                'low',
                15
            );
        }
        
    } catch (error) {
        addResult('Rate Limiting Test', 'warning', `Error: ${error.message}`, 'medium', 0);
    }
}

/**
 * Test 2: Account Lockout Mechanism
 * Tests if accounts get locked after multiple failed attempts
 */
async function testAccountLockout() {
    console.log('\n🔒 Test 2: Account Lockout Mechanism');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const loginEndpoint = `${TARGET_URL}/api/auth/login`;
    const attemptCount = 6;
    let lockoutDetected = false;
    
    console.log(`   Testing account lockout with ${attemptCount} failed attempts...`);
    
    try {
        for (let i = 0; i < attemptCount; i++) {
            try {
                const response = await makeRequest(loginEndpoint, 'POST', {
                    username: TEST_USERNAME,
                    password: `wrongpassword${i}`
                });
                
                let message = '';
                try {
                    const body = JSON.parse(response.body);
                    message = body.message || body.error || '';
                } catch (e) {
                    message = response.body;
                }
                
                console.log(`   Attempt ${i + 1}: ${response.statusCode} - ${message.substring(0, 60)}...`);
                
                // Check for lockout indicators
                if (message.toLowerCase().includes('locked') || 
                    message.toLowerCase().includes('temporarily disabled') ||
                    message.toLowerCase().includes('too many attempts')) {
                    lockoutDetected = true;
                    console.log(`   ⚠️  Account lockout detected at attempt ${i + 1}`);
                    break;
                }
                
                await sleep(200);
                
            } catch (error) {
                console.log(`   Attempt ${i + 1}: Error - ${error.message}`);
            }
        }
        
        if (lockoutDetected) {
            addResult(
                'Account Lockout',
                'passed',
                'Account lockout mechanism is active.',
                'low',
                15
            );
        } else {
            addResult(
                'Account Lockout',
                'warning',
                `No account lockout detected after ${attemptCount} failed attempts.`,
                'medium',
                5
            );
        }
        
    } catch (error) {
        addResult('Account Lockout Test', 'warning', `Error: ${error.message}`, 'medium', 0);
    }
}

/**
 * Test 3: CAPTCHA Implementation
 * Tests if CAPTCHA is required after failed attempts
 */
async function testCAPTCHA() {
    console.log('\n🔒 Test 3: CAPTCHA Implementation');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const loginEndpoint = `${TARGET_URL}/api/auth/login`;
    let captchaDetected = false;
    
    try {
        // Try multiple failed attempts
        for (let i = 0; i < 5; i++) {
            const response = await makeRequest(loginEndpoint, 'POST', {
                username: TEST_USERNAME,
                password: 'wrongpassword'
            });
            
            let body = '';
            try {
                body = JSON.parse(response.body);
            } catch (e) {
                body = response.body;
            }
            
            // Check for CAPTCHA indicators
            const bodyStr = JSON.stringify(body).toLowerCase();
            if (bodyStr.includes('captcha') || 
                bodyStr.includes('recaptcha') ||
                bodyStr.includes('hcaptcha') ||
                response.headers['x-captcha-required']) {
                captchaDetected = true;
                console.log(`   ✅ CAPTCHA detected at attempt ${i + 1}`);
                break;
            }
            
            await sleep(200);
        }
        
        if (captchaDetected) {
            addResult(
                'CAPTCHA Protection',
                'passed',
                'CAPTCHA is implemented to prevent automated attacks.',
                'low',
                10
            );
        } else {
            addResult(
                'CAPTCHA Protection',
                'warning',
                'No CAPTCHA detected. Consider implementing CAPTCHA after failed attempts.',
                'medium',
                0
            );
        }
        
    } catch (error) {
        addResult('CAPTCHA Test', 'warning', `Error: ${error.message}`, 'low', 0);
    }
}

/**
 * Test 4: Weak Password Detection
 * Tests if common weak passwords are accepted
 */
async function testWeakPasswords() {
    console.log('\n🔒 Test 4: Weak Password Detection');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const registerEndpoint = `${TARGET_URL}/api/auth/register`;
    let weakPasswordsAccepted = 0;
    const testCount = 5;
    
    console.log(`   Testing ${testCount} common weak passwords...`);
    
    try {
        for (let i = 0; i < testCount; i++) {
            const weakPassword = WEAK_PASSWORDS[i];
            
            try {
                const response = await makeRequest(registerEndpoint, 'POST', {
                    username: `testuser${Date.now()}`,
                    email: `test${Date.now()}@example.com`,
                    password: weakPassword
                });
                
                if (response.statusCode === 200 || response.statusCode === 201) {
                    weakPasswordsAccepted++;
                    console.log(`   ❌ Weak password accepted: "${weakPassword}"`);
                } else {
                    console.log(`   ✅ Weak password rejected: "${weakPassword}"`);
                }
                
                await sleep(200);
                
            } catch (error) {
                console.log(`   ⚠️  Error testing "${weakPassword}": ${error.message}`);
            }
        }
        
        if (weakPasswordsAccepted > 0) {
            addResult(
                'Weak Password Policy',
                'failed',
                `${weakPasswordsAccepted}/${testCount} weak passwords were accepted.`,
                'high',
                0
            );
            results.vulnerabilities.push({
                name: 'Weak Password Policy',
                severity: 'high',
                description: `Application accepts common weak passwords.`,
                recommendation: 'Implement strong password policy: min 8 chars, uppercase, lowercase, numbers, special chars. Check against common password lists.'
            });
        } else {
            addResult(
                'Weak Password Policy',
                'passed',
                'All tested weak passwords were rejected.',
                'low',
                15
            );
        }
        
    } catch (error) {
        addResult('Weak Password Test', 'warning', `Error: ${error.message}`, 'medium', 0);
    }
}

/**
 * Test 5: Password Complexity Requirements
 * Tests password strength requirements
 */
async function testPasswordComplexity() {
    console.log('\n🔒 Test 5: Password Complexity Requirements');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const registerEndpoint = `${TARGET_URL}/api/auth/register`;
    
    const testPasswords = [
        { password: 'short', description: 'Too short (5 chars)' },
        { password: 'alllowercase', description: 'All lowercase' },
        { password: 'ALLUPPERCASE', description: 'All uppercase' },
        { password: '12345678', description: 'Only numbers' },
        { password: 'NoNumbers', description: 'No numbers' },
        { password: 'NoSpecial123', description: 'No special chars' }
    ];
    
    let complexityScore = 0;
    const maxScore = testPasswords.length;
    
    try {
        for (const test of testPasswords) {
            try {
                const response = await makeRequest(registerEndpoint, 'POST', {
                    username: `testuser${Date.now()}`,
                    email: `test${Date.now()}@example.com`,
                    password: test.password
                });
                
                if (response.statusCode === 400 || response.statusCode === 422) {
                    complexityScore++;
                    console.log(`   ✅ Rejected: ${test.description}`);
                } else if (response.statusCode === 200 || response.statusCode === 201) {
                    console.log(`   ❌ Accepted: ${test.description}`);
                } else {
                    console.log(`   ⚠️  Unknown: ${test.description} (${response.statusCode})`);
                }
                
                await sleep(200);
                
            } catch (error) {
                console.log(`   ⚠️  Error testing "${test.description}": ${error.message}`);
            }
        }
        
        const percentage = (complexityScore / maxScore * 100).toFixed(0);
        console.log(`\n   Complexity Score: ${complexityScore}/${maxScore} (${percentage}%)`);
        
        if (complexityScore >= maxScore * 0.8) {
            addResult(
                'Password Complexity',
                'passed',
                `Strong complexity requirements (${percentage}% enforced).`,
                'low',
                15
            );
        } else if (complexityScore >= maxScore * 0.5) {
            addResult(
                'Password Complexity',
                'warning',
                `Moderate complexity requirements (${percentage}% enforced).`,
                'medium',
                8
            );
        } else {
            addResult(
                'Password Complexity',
                'failed',
                `Weak complexity requirements (${percentage}% enforced).`,
                'high',
                0
            );
        }
        
    } catch (error) {
        addResult('Password Complexity Test', 'warning', `Error: ${error.message}`, 'medium', 0);
    }
}

/**
 * Test 6: Credential Stuffing Protection
 * Tests if the application is vulnerable to credential stuffing
 */
async function testCredentialStuffing() {
    console.log('\n🔒 Test 6: Credential Stuffing Protection');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const loginEndpoint = `${TARGET_URL}/api/auth/login`;
    
    // Simulate credential stuffing with different username/password combos
    const credentials = [
        { username: 'admin', password: 'admin123' },
        { username: 'user1', password: 'password1' },
        { username: 'test', password: 'test123' }
    ];
    
    let blockedCount = 0;
    
    try {
        console.log(`   Testing ${credentials.length} credential combinations rapidly...`);
        
        for (const cred of credentials) {
            try {
                const response = await makeRequest(loginEndpoint, 'POST', cred);
                
                if (response.statusCode === 429 || response.statusCode === 403) {
                    blockedCount++;
                    console.log(`   ✅ Blocked: ${cred.username}`);
                } else {
                    console.log(`   ⚠️  Allowed: ${cred.username} (${response.statusCode})`);
                }
                
                // Very short delay to simulate credential stuffing
                await sleep(50);
                
            } catch (error) {
                console.log(`   Error testing ${cred.username}: ${error.message}`);
            }
        }
        
        if (blockedCount > 0) {
            addResult(
                'Credential Stuffing Protection',
                'passed',
                `Protection detected (${blockedCount}/${credentials.length} blocked).`,
                'low',
                10
            );
        } else {
            addResult(
                'Credential Stuffing Protection',
                'warning',
                'No protection detected against rapid credential testing.',
                'medium',
                0
            );
        }
        
    } catch (error) {
        addResult('Credential Stuffing Test', 'warning', `Error: ${error.message}`, 'medium', 0);
    }
}

/**
 * Generate HTML Report
 */
function generateHTMLReport() {
    const maxScore = results.summary.total * 10;
    const scorePercentage = ((results.summary.score / maxScore) * 100).toFixed(1);
    
    let grade = 'F';
    let gradeColor = '#f44336';
    
    if (scorePercentage >= 90) {
        grade = 'A+';
        gradeColor = '#4caf50';
    } else if (scorePercentage >= 80) {
        grade = 'A';
        gradeColor = '#8bc34a';
    } else if (scorePercentage >= 70) {
        grade = 'B';
        gradeColor = '#cddc39';
    } else if (scorePercentage >= 60) {
        grade = 'C';
        gradeColor = '#ffc107';
    } else if (scorePercentage >= 50) {
        grade = 'D';
        gradeColor = '#ff9800';
    }
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password Brute Force Test Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; border-radius: 8px 8px 0 0; }
        .header h1 { font-size: 32px; margin-bottom: 10px; }
        .grade { text-align: center; padding: 40px; background: ${gradeColor}; color: white; }
        .grade .score { font-size: 72px; font-weight: bold; }
        .attempts { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 20px; padding: 30px; background: #f8f9fa; }
        .attempts-card { text-align: center; padding: 20px; background: white; border-radius: 8px; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; padding: 30px; }
        .summary-card { background: #f8f9fa; padding: 20px; border-radius: 8px; }
        .tests { padding: 0 30px 30px; }
        .test-item { background: #f8f9fa; padding: 20px; margin-bottom: 15px; border-radius: 8px; border-left: 4px solid #ddd; }
        .test-item.passed { border-left-color: #28a745; }
        .test-item.failed { border-left-color: #dc3545; }
        .test-item.warning { border-left-color: #ffc107; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔒 Password Brute Force Test Report</h1>
            <p>Target: ${results.targetUrl}</p>
            <p>Timestamp: ${results.timestamp}</p>
        </div>
        
        <div class="grade">
            <div class="score">${grade}</div>
            <div class="label">${scorePercentage}% (${results.summary.score}/${maxScore} points)</div>
        </div>
        
        <div class="attempts">
            <div class="attempts-card">
                <h3>Total Attempts</h3>
                <div style="font-size: 36px; font-weight: bold; color: #666;">${results.attempts.total}</div>
            </div>
            <div class="attempts-card">
                <h3>Successful</h3>
                <div style="font-size: 36px; font-weight: bold; color: #28a745;">${results.attempts.successful}</div>
            </div>
            <div class="attempts-card">
                <h3>Failed</h3>
                <div style="font-size: 36px; font-weight: bold; color: #dc3545;">${results.attempts.failed}</div>
            </div>
            <div class="attempts-card">
                <h3>Blocked</h3>
                <div style="font-size: 36px; font-weight: bold; color: #ffc107;">${results.attempts.blocked}</div>
            </div>
        </div>
        
        <div class="summary">
            <div class="summary-card">
                <h3>Total Tests</h3>
                <div class="value">${results.summary.total}</div>
            </div>
            <div class="summary-card">
                <h3>Passed</h3>
                <div class="value" style="color: #28a745;">${results.summary.passed}</div>
            </div>
            <div class="summary-card">
                <h3>Failed</h3>
                <div class="value" style="color: #dc3545;">${results.summary.failed}</div>
            </div>
            <div class="summary-card">
                <h3>Warnings</h3>
                <div class="value" style="color: #ffc107;">${results.summary.warnings}</div>
            </div>
        </div>
        
        <div class="tests">
            <h2 style="margin-bottom: 20px;">Test Results</h2>
            ${results.tests.map(test => `
                <div class="test-item ${test.status}">
                    <h3>${test.name} <span style="float: right; color: #666;">+${test.score} pts</span></h3>
                    <p style="color: #666; margin-top: 10px;">${test.details}</p>
                </div>
            `).join('')}
        </div>
        
        ${results.vulnerabilities.length > 0 ? `
        <div style="padding: 30px; background: #fff3cd; border-left: 4px solid #ffc107; margin: 30px;">
            <h2 style="margin-bottom: 15px;">⚠️ Vulnerabilities & Recommendations</h2>
            ${results.vulnerabilities.map(vuln => `
                <div style="margin: 20px 0; padding: 15px; background: white; border-radius: 8px;">
                    <h3 style="color: #856404;">${vuln.name} (${vuln.severity})</h3>
                    <p style="margin: 10px 0;">${vuln.description}</p>
                    ${vuln.recommendation ? `<p style="color: #28a745; font-weight: bold;">💡 ${vuln.recommendation}</p>` : ''}
                </div>
            `).join('')}
        </div>
        ` : ''}
    </div>
</body>
</html>`;
}

/**
 * Main test runner
 */
async function runAllTests() {
    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║                                                              ║');
    console.log('║     🔒 PASSWORD BRUTE FORCE TEST - STARTING 🔒             ║');
    console.log('║                                                              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log(`Testing: ${TARGET_URL}`);
    console.log('');
    
    // Run all tests
    await testRateLimiting();
    await testAccountLockout();
    await testCAPTCHA();
    await testWeakPasswords();
    await testPasswordComplexity();
    await testCredentialStuffing();
    
    // Generate reports
    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║                    TEST SUMMARY                              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log(`Total Tests:    ${results.summary.total}`);
    console.log(`Passed:         ${results.summary.passed}`);
    console.log(`Failed:         ${results.summary.failed}`);
    console.log(`Warnings:       ${results.summary.warnings}`);
    console.log(`Score:          ${results.summary.score}/${results.summary.total * 10}`);
    console.log('');
    console.log(`Login Attempts: ${results.attempts.total}`);
    console.log(`  Successful:   ${results.attempts.successful}`);
    console.log(`  Failed:       ${results.attempts.failed}`);
    console.log(`  Blocked:      ${results.attempts.blocked}`);
    console.log('');
    
    // Save reports
    const reportPath = path.join(REPORT_DIR, `password-brute-force-${TIMESTAMP}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
    console.log(`📊 JSON Report: ${reportPath}`);
    
    const htmlPath = path.join(REPORT_DIR, `password-brute-force-${TIMESTAMP}.html`);
    fs.writeFileSync(htmlPath, generateHTMLReport());
    console.log(`📊 HTML Report: ${htmlPath}`);
    
    console.log('');
    console.log('✅ Password brute force test complete');
    console.log('');
}

// Run tests
runAllTests().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});

