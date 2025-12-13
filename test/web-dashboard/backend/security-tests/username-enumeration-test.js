/**
 * Username Enumeration Test
 * 
 * Tests for username enumeration vulnerabilities in authentication systems.
 * Username enumeration allows attackers to determine valid usernames by
 * analyzing differences in application responses.
 * 
 * Based on OWASP Testing Guide:
 * https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/03-Identity_Management_Testing/04-Testing_for_Account_Enumeration_and_Guessable_User_Account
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
    summary: {
        total: 0,
        passed: 0,
        failed: 0,
        warnings: 0,
        score: 0
    }
};

// Common test usernames
const TEST_USERNAMES = [
    'admin',
    'administrator',
    'test',
    'user',
    'root',
    'guest',
    'demo',
    'testuser',
    'nonexistentuser12345',
    'invalid_user_xyz'
];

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
                rejectUnauthorized: false, // For self-signed certificates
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
                        body: body,
                        responseTime: Date.now()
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
                    skipped: true,
                    responseTime: Date.now()
                });
            });
            
            req.on('timeout', () => {
                req.destroy();
                resolve({
                    statusCode: 0,
                    headers: {},
                    body: '',
                    error: 'Request timeout',
                    skipped: true,
                    responseTime: Date.now()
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
                skipped: true,
                responseTime: Date.now()
            });
        }
    });
}

/**
 * Test 1: Login Response Time Difference
 * Valid usernames may take longer to process due to password hashing
 */
async function testLoginResponseTime() {
    console.log('\n🔍 Test 1: Login Response Time Analysis');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const loginEndpoint = `${TARGET_URL}/api/auth/login`;
    const responseTimes = {};
    
    try {
        for (const username of TEST_USERNAMES) {
            const startTime = Date.now();
            
            try {
                await makeRequest(loginEndpoint, 'POST', {
                    username: username,
                    password: 'wrongpassword123'
                });
            } catch (error) {
                // Ignore errors, we're measuring timing
            }
            
            const endTime = Date.now();
            responseTimes[username] = endTime - startTime;
            
            console.log(`   ${username}: ${responseTimes[username]}ms`);
        }
        
        // Analyze timing differences
        const times = Object.values(responseTimes);
        const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
        const maxTime = Math.max(...times);
        const minTime = Math.min(...times);
        const timeDiff = maxTime - minTime;
        
        console.log(`\n   Average: ${avgTime.toFixed(2)}ms`);
        console.log(`   Min: ${minTime}ms, Max: ${maxTime}ms`);
        console.log(`   Difference: ${timeDiff}ms`);
        
        if (timeDiff > 200) {
            addResult(
                'Login Response Time Consistency',
                'failed',
                `Significant timing difference (${timeDiff}ms) detected. May allow username enumeration.`,
                'high',
                0
            );
            results.vulnerabilities.push({
                name: 'Username Enumeration via Timing Attack',
                severity: 'high',
                description: `Response times vary significantly (${timeDiff}ms difference), potentially revealing valid usernames.`,
                recommendation: 'Implement constant-time password verification and add random delays.'
            });
        } else if (timeDiff > 100) {
            addResult(
                'Login Response Time Consistency',
                'warning',
                `Moderate timing difference (${timeDiff}ms) detected.`,
                'medium',
                5
            );
        } else {
            addResult(
                'Login Response Time Consistency',
                'passed',
                `Response times are consistent (${timeDiff}ms difference).`,
                'low',
                10
            );
        }
        
    } catch (error) {
        addResult('Login Response Time Test', 'warning', `Error: ${error.message}`, 'medium', 0);
    }
}

/**
 * Test 2: Error Message Analysis
 * Different error messages for valid vs invalid usernames
 */
async function testErrorMessages() {
    console.log('\n🔍 Test 2: Error Message Analysis');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const loginEndpoint = `${TARGET_URL}/api/auth/login`;
    const errorMessages = {};
    
    try {
        for (const username of TEST_USERNAMES.slice(0, 3)) {
            try {
                const response = await makeRequest(loginEndpoint, 'POST', {
                    username: username,
                    password: 'wrongpassword123'
                });
                
                let errorMsg = 'No error message';
                try {
                    const body = JSON.parse(response.body);
                    errorMsg = body.error || body.message || 'No error message';
                } catch (e) {
                    errorMsg = response.body.substring(0, 100);
                }
                
                errorMessages[username] = {
                    statusCode: response.statusCode,
                    message: errorMsg
                };
                
                console.log(`   ${username}:`);
                console.log(`     Status: ${response.statusCode}`);
                console.log(`     Message: ${errorMsg.substring(0, 80)}...`);
                
            } catch (error) {
                errorMessages[username] = {
                    error: error.message
                };
            }
        }
        
        // Check for unique error messages
        const uniqueMessages = new Set(Object.values(errorMessages).map(e => e.message));
        
        if (uniqueMessages.size > 1) {
            addResult(
                'Error Message Consistency',
                'failed',
                `Different error messages detected (${uniqueMessages.size} unique messages). May reveal valid usernames.`,
                'high',
                0
            );
            results.vulnerabilities.push({
                name: 'Username Enumeration via Error Messages',
                severity: 'high',
                description: 'Application returns different error messages for valid and invalid usernames.',
                recommendation: 'Use generic error messages like "Invalid username or password" for all login failures.'
            });
        } else {
            addResult(
                'Error Message Consistency',
                'passed',
                'Error messages are consistent across different usernames.',
                'low',
                10
            );
        }
        
    } catch (error) {
        addResult('Error Message Test', 'warning', `Error: ${error.message}`, 'medium', 0);
    }
}

/**
 * Test 3: HTTP Status Code Analysis
 * Different status codes for valid vs invalid usernames
 */
async function testStatusCodes() {
    console.log('\n🔍 Test 3: HTTP Status Code Analysis');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const loginEndpoint = `${TARGET_URL}/api/auth/login`;
    const statusCodes = {};
    
    try {
        for (const username of TEST_USERNAMES.slice(0, 3)) {
            try {
                const response = await makeRequest(loginEndpoint, 'POST', {
                    username: username,
                    password: 'wrongpassword123'
                });
                
                statusCodes[username] = response.statusCode;
                console.log(`   ${username}: ${response.statusCode}`);
                
            } catch (error) {
                statusCodes[username] = 'error';
            }
        }
        
        // Check for unique status codes
        const uniqueCodes = new Set(Object.values(statusCodes));
        
        if (uniqueCodes.size > 1) {
            addResult(
                'Status Code Consistency',
                'failed',
                `Different status codes detected (${Array.from(uniqueCodes).join(', ')}). May reveal valid usernames.`,
                'high',
                0
            );
            results.vulnerabilities.push({
                name: 'Username Enumeration via Status Codes',
                severity: 'high',
                description: 'Application returns different HTTP status codes for valid and invalid usernames.',
                recommendation: 'Return the same status code (e.g., 401 Unauthorized) for all authentication failures.'
            });
        } else {
            addResult(
                'Status Code Consistency',
                'passed',
                'Status codes are consistent across different usernames.',
                'low',
                10
            );
        }
        
    } catch (error) {
        addResult('Status Code Test', 'warning', `Error: ${error.message}`, 'medium', 0);
    }
}

/**
 * Test 4: Password Reset Enumeration
 * Password reset may reveal if username exists
 */
async function testPasswordReset() {
    console.log('\n🔍 Test 4: Password Reset Enumeration');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const resetEndpoint = `${TARGET_URL}/api/auth/forgot-password`;
    const resetResponses = {};
    
    try {
        for (const username of TEST_USERNAMES.slice(0, 3)) {
            try {
                const response = await makeRequest(resetEndpoint, 'POST', {
                    username: username
                });
                
                let message = 'No message';
                try {
                    const body = JSON.parse(response.body);
                    message = body.message || body.error || 'No message';
                } catch (e) {
                    message = response.body.substring(0, 100);
                }
                
                resetResponses[username] = {
                    statusCode: response.statusCode,
                    message: message
                };
                
                console.log(`   ${username}:`);
                console.log(`     Status: ${response.statusCode}`);
                console.log(`     Message: ${message.substring(0, 80)}...`);
                
            } catch (error) {
                resetResponses[username] = {
                    error: error.message
                };
            }
        }
        
        // Check for unique messages
        const uniqueMessages = new Set(Object.values(resetResponses).map(r => r.message));
        
        if (uniqueMessages.size > 1) {
            addResult(
                'Password Reset Message Consistency',
                'failed',
                `Different messages detected (${uniqueMessages.size} unique). May reveal valid usernames.`,
                'medium',
                0
            );
            results.vulnerabilities.push({
                name: 'Username Enumeration via Password Reset',
                severity: 'medium',
                description: 'Password reset functionality returns different messages for valid and invalid usernames.',
                recommendation: 'Always return: "If the account exists, a password reset link has been sent."'
            });
        } else {
            addResult(
                'Password Reset Message Consistency',
                'passed',
                'Password reset messages are consistent.',
                'low',
                10
            );
        }
        
    } catch (error) {
        addResult('Password Reset Test', 'warning', `Error: ${error.message}`, 'medium', 0);
    }
}

/**
 * Test 5: Account Registration Enumeration
 * Registration may reveal if username is taken
 */
async function testRegistrationEnumeration() {
    console.log('\n🔍 Test 5: Account Registration Enumeration');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const registerEndpoint = `${TARGET_URL}/api/auth/register`;
    
    try {
        const testUsername = 'admin';
        const response = await makeRequest(registerEndpoint, 'POST', {
            username: testUsername,
            email: 'test@example.com',
            password: 'TestPassword123!'
        });
        
        let message = 'No message';
        try {
            const body = JSON.parse(response.body);
            message = body.message || body.error || 'No message';
        } catch (e) {
            message = response.body.substring(0, 100);
        }
        
        console.log(`   Status: ${response.statusCode}`);
        console.log(`   Message: ${message}`);
        
        // Check if message reveals username existence
        const revealsUsername = message.toLowerCase().includes('username') && 
                               (message.toLowerCase().includes('exists') || 
                                message.toLowerCase().includes('taken') ||
                                message.toLowerCase().includes('already'));
        
        if (revealsUsername) {
            addResult(
                'Registration Username Disclosure',
                'warning',
                'Registration endpoint may reveal if username exists.',
                'low',
                5
            );
        } else {
            addResult(
                'Registration Username Disclosure',
                'passed',
                'Registration endpoint does not reveal username existence.',
                'low',
                10
            );
        }
        
    } catch (error) {
        addResult('Registration Test', 'warning', `Error: ${error.message}`, 'low', 0);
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
    <title>Username Enumeration Test Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; border-radius: 8px 8px 0 0; }
        .header h1 { font-size: 32px; margin-bottom: 10px; }
        .grade { text-align: center; padding: 40px; background: ${gradeColor}; color: white; }
        .grade .score { font-size: 72px; font-weight: bold; }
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
            <h1>🔍 Username Enumeration Test Report</h1>
            <p>Target: ${results.targetUrl}</p>
            <p>Timestamp: ${results.timestamp}</p>
        </div>
        
        <div class="grade">
            <div class="score">${grade}</div>
            <div class="label">${scorePercentage}% (${results.summary.score}/${maxScore} points)</div>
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
    console.log('║        🔍 USERNAME ENUMERATION TEST - STARTING 🔍           ║');
    console.log('║                                                              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log(`Testing: ${TARGET_URL}`);
    console.log('');
    
    // Run all tests
    await testLoginResponseTime();
    await testErrorMessages();
    await testStatusCodes();
    await testPasswordReset();
    await testRegistrationEnumeration();
    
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
    
    // Save reports
    const reportPath = path.join(REPORT_DIR, `username-enumeration-${TIMESTAMP}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
    console.log(`📊 JSON Report: ${reportPath}`);
    
    const htmlPath = path.join(REPORT_DIR, `username-enumeration-${TIMESTAMP}.html`);
    fs.writeFileSync(htmlPath, generateHTMLReport());
    console.log(`📊 HTML Report: ${htmlPath}`);
    
    console.log('');
    console.log('✅ Username enumeration test complete');
    console.log('');
}

// Run tests
runAllTests().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});

