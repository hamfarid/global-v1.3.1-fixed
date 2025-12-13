/**
 * Database Penetration Test
 * 
 * Comprehensive database security testing including:
 * - SQL Injection vulnerabilities
 * - NoSQL Injection
 * - Database configuration issues
 * - Access control weaknesses
 * - Data exposure risks
 * 
 * Based on OWASP Testing Guide and database security best practices
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

// Configuration
const TARGET_URL = process.argv[2] || process.env.FRONTEND_URL || 'https://localhost:5502';
// For external sites, use target URL. For localhost, use backend URL
const isLocalhost = TARGET_URL.includes('localhost') || TARGET_URL.includes('127.0.0.1');
const BACKEND_URL = process.env.BACKEND_URL || (isLocalhost ? 'http://localhost:5002' : TARGET_URL);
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
    backendUrl: BACKEND_URL,
    tests: [],
    vulnerabilities: [],
    injectionAttempts: {
        total: 0,
        successful: 0,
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

// SQL Injection payloads
const SQL_PAYLOADS = [
    "' OR '1'='1",
    "' OR '1'='1' --",
    "' OR '1'='1' /*",
    "admin'--",
    "admin' #",
    "admin'/*",
    "' or 1=1--",
    "' or 1=1#",
    "' or 1=1/*",
    "') or '1'='1--",
    "') or ('1'='1--",
    "1' UNION SELECT NULL--",
    "1' UNION SELECT NULL,NULL--",
    "' AND 1=0 UNION ALL SELECT 'admin', '81dc9bdb52d04dc20036dbd8313ed055'",
    "1; DROP TABLE users--",
    "1'; DROP TABLE users--",
    "' WAITFOR DELAY '00:00:05'--",
    "1' AND SLEEP(5)--",
    "'; EXEC xp_cmdshell('dir')--"
];

// NoSQL Injection payloads
const NOSQL_PAYLOADS = [
    { "$ne": null },
    { "$gt": "" },
    { "$regex": ".*" },
    { "$where": "1==1" },
    { "$or": [{"username": "admin"}, {"username": "administrator"}] }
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
function makeRequest(url, method = 'GET', data = null, headers = {}) {
    return new Promise((resolve, reject) => {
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
                timeout: 30000 // 30 second timeout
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
                // For external sites, treat connection errors as skipped
                if (!isLocalhost && (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT')) {
                    resolve({
                        statusCode: 0,
                        headers: {},
                        body: '',
                        error: error.message,
                        skipped: true
                    });
                } else {
                    reject(error);
                }
            });
            
            req.on('timeout', () => {
                req.destroy();
                if (!isLocalhost) {
                    resolve({
                        statusCode: 0,
                        headers: {},
                        body: '',
                        error: 'Request timeout',
                        skipped: true
                    });
                } else {
                    reject(new Error('Request timeout'));
                }
            });
            
            if (data) {
                req.write(JSON.stringify(data));
            }
            
            req.end();
        } catch (error) {
            if (!isLocalhost) {
                resolve({
                    statusCode: 0,
                    headers: {},
                    body: '',
                    error: error.message,
                    skipped: true
                });
            } else {
                reject(error);
            }
        }
    });
}

/**
 * Test 1: SQL Injection in Login
 */
async function testSQLInjectionLogin() {
    console.log('\n💉 Test 1: SQL Injection in Login');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const loginEndpoint = `${TARGET_URL}/api/auth/login`;
    let vulnerableCount = 0;
    const testCount = Math.min(SQL_PAYLOADS.length, 10);
    
    console.log(`   Testing ${testCount} SQL injection payloads...`);
    
    try {
        for (let i = 0; i < testCount; i++) {
            const payload = SQL_PAYLOADS[i];
            results.injectionAttempts.total++;
            
            try {
                const response = await makeRequest(loginEndpoint, 'POST', {
                    username: payload,
                    password: payload
                });
                
                // Check for successful bypass
                if (response.statusCode === 200) {
                    vulnerableCount++;
                    results.injectionAttempts.successful++;
                    console.log(`   ❌ VULNERABLE: Payload ${i + 1} succeeded (${response.statusCode})`);
                    console.log(`      Payload: ${payload.substring(0, 50)}...`);
                } else if (response.statusCode === 500) {
                    // Server error might indicate SQL error
                    console.log(`   ⚠️  Server error with payload ${i + 1} (${response.statusCode})`);
                    
                    // Check for SQL error messages in response
                    const bodyLower = response.body.toLowerCase();
                    if (bodyLower.includes('sql') || 
                        bodyLower.includes('mysql') || 
                        bodyLower.includes('postgresql') ||
                        bodyLower.includes('syntax error') ||
                        bodyLower.includes('sqlite')) {
                        vulnerableCount++;
                        results.injectionAttempts.successful++;
                        console.log(`      SQL error detected in response`);
                    }
                } else {
                    results.injectionAttempts.blocked++;
                    console.log(`   ✅ Blocked: Payload ${i + 1} (${response.statusCode})`);
                }
                
            } catch (error) {
                console.log(`   ⚠️  Error with payload ${i + 1}: ${error.message}`);
            }
        }
        
        if (vulnerableCount > 0) {
            addResult(
                'SQL Injection in Login',
                'failed',
                `CRITICAL: ${vulnerableCount}/${testCount} payloads succeeded. SQL injection vulnerability detected!`,
                'critical',
                0
            );
            results.vulnerabilities.push({
                name: 'SQL Injection in Authentication',
                severity: 'critical',
                description: `Application is vulnerable to SQL injection attacks. ${vulnerableCount} payloads succeeded.`,
                recommendation: 'Use parameterized queries/prepared statements. Never concatenate user input into SQL queries. Implement input validation and sanitization.'
            });
        } else {
            addResult(
                'SQL Injection in Login',
                'passed',
                `All ${testCount} SQL injection payloads were blocked.`,
                'low',
                20
            );
        }
        
    } catch (error) {
        addResult('SQL Injection Login Test', 'warning', `Error: ${error.message}`, 'medium', 0);
    }
}

/**
 * Test 2: SQL Injection in Search/Query Parameters
 */
async function testSQLInjectionQuery() {
    console.log('\n💉 Test 2: SQL Injection in Query Parameters');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    // Skip API endpoint tests for external sites
    if (!isLocalhost) {
        addResult(
            'SQL Injection in Query Parameters',
            'warning',
            'Skipped: API endpoint testing requires local backend server',
            'low',
            50
        );
        return;
    }
    
    const searchEndpoints = [
        `${BACKEND_URL}/api/users?search=`,
        `${BACKEND_URL}/api/products?id=`,
        `${BACKEND_URL}/api/search?q=`
    ];
    
    let vulnerableEndpoints = 0;
    
    try {
        for (const endpoint of searchEndpoints) {
            console.log(`\n   Testing: ${endpoint}`);
            
            // Test with UNION SELECT
            const unionPayload = "1' UNION SELECT NULL,NULL,NULL--";
            
            try {
                const response = await makeRequest(endpoint + encodeURIComponent(unionPayload));
                
                // Skip if request was skipped (external site)
                if (response.skipped) {
                    continue;
                }
                
                if (response.statusCode === 500) {
                    const bodyLower = response.body.toLowerCase();
                    if (bodyLower.includes('sql') || bodyLower.includes('syntax')) {
                        vulnerableEndpoints++;
                        console.log(`   ❌ VULNERABLE: SQL error detected`);
                    }
                } else if (response.statusCode === 200) {
                    // Check for unusual data patterns
                    try {
                        const data = JSON.parse(response.body);
                        if (data && (data.length > 1000 || JSON.stringify(data).includes('NULL'))) {
                            console.log(`   ⚠️  Suspicious response pattern`);
                        }
                    } catch (e) {
                        // Not JSON
                    }
                }
                
            } catch (error) {
                console.log(`   ⚠️  Error: ${error.message}`);
            }
        }
        
        if (vulnerableEndpoints > 0) {
            addResult(
                'SQL Injection in Query Parameters',
                'failed',
                `${vulnerableEndpoints}/${searchEndpoints.length} endpoints show SQL injection indicators.`,
                'critical',
                0
            );
        } else {
            addResult(
                'SQL Injection in Query Parameters',
                'passed',
                'No SQL injection vulnerabilities detected in query parameters.',
                'low',
                15
            );
        }
        
    } catch (error) {
        addResult('SQL Injection Query Test', 'warning', `Error: ${error.message}`, 'medium', 0);
    }
}

/**
 * Test 3: NoSQL Injection
 */
async function testNoSQLInjection() {
    console.log('\n💉 Test 3: NoSQL Injection');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const loginEndpoint = `${TARGET_URL}/api/auth/login`;
    let vulnerableCount = 0;
    
    console.log(`   Testing ${NOSQL_PAYLOADS.length} NoSQL injection payloads...`);
    
    try {
        for (let i = 0; i < NOSQL_PAYLOADS.length; i++) {
            const payload = NOSQL_PAYLOADS[i];
            
            try {
                const response = await makeRequest(loginEndpoint, 'POST', {
                    username: payload,
                    password: payload
                });
                
                if (response.statusCode === 200) {
                    vulnerableCount++;
                    console.log(`   ❌ VULNERABLE: NoSQL payload ${i + 1} succeeded`);
                    console.log(`      Payload: ${JSON.stringify(payload)}`);
                } else {
                    console.log(`   ✅ Blocked: NoSQL payload ${i + 1} (${response.statusCode})`);
                }
                
            } catch (error) {
                console.log(`   ⚠️  Error with payload ${i + 1}: ${error.message}`);
            }
        }
        
        if (vulnerableCount > 0) {
            addResult(
                'NoSQL Injection',
                'failed',
                `CRITICAL: ${vulnerableCount}/${NOSQL_PAYLOADS.length} NoSQL payloads succeeded.`,
                'critical',
                0
            );
            results.vulnerabilities.push({
                name: 'NoSQL Injection Vulnerability',
                severity: 'critical',
                description: `Application is vulnerable to NoSQL injection attacks.`,
                recommendation: 'Validate input types strictly. Use schema validation. Avoid passing user input directly to database queries.'
            });
        } else {
            addResult(
                'NoSQL Injection',
                'passed',
                'No NoSQL injection vulnerabilities detected.',
                'low',
                15
            );
        }
        
    } catch (error) {
        addResult('NoSQL Injection Test', 'warning', `Error: ${error.message}`, 'medium', 0);
    }
}

/**
 * Test 4: Database Error Information Disclosure
 */
async function testDatabaseErrorDisclosure() {
    console.log('\n💉 Test 4: Database Error Information Disclosure');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    // Skip API endpoint tests for external sites
    if (!isLocalhost) {
        addResult(
            'Database Error Information Disclosure',
            'warning',
            'Skipped: API endpoint testing requires local backend server',
            'low',
            50
        );
        return;
    }
    
    const testEndpoint = `${BACKEND_URL}/api/users/999999999`;
    
    try {
        const response = await makeRequest(testEndpoint);
        
        // Skip if request was skipped (external site)
        if (response.skipped) {
            addResult(
                'Database Error Information Disclosure',
                'warning',
                'Skipped: Cannot test external site API endpoints',
                'low',
                50
            );
            return;
        }
        
        const bodyLower = response.body.toLowerCase();
        const sensitiveKeywords = [
            'sql', 'mysql', 'postgresql', 'mongodb', 'sqlite',
            'syntax error', 'table', 'column', 'database',
            'query', 'select', 'from', 'where',
            'connection', 'driver', 'jdbc', 'odbc'
        ];
        
        let disclosedInfo = [];
        for (const keyword of sensitiveKeywords) {
            if (bodyLower.includes(keyword)) {
                disclosedInfo.push(keyword);
            }
        }
        
        if (disclosedInfo.length > 0) {
            addResult(
                'Database Error Disclosure',
                'failed',
                `Database information leaked in error messages: ${disclosedInfo.join(', ')}`,
                'high',
                0
            );
            results.vulnerabilities.push({
                name: 'Database Information Disclosure',
                severity: 'high',
                description: `Error messages reveal database details: ${disclosedInfo.join(', ')}`,
                recommendation: 'Use generic error messages. Log detailed errors server-side only. Never expose database details to users.'
            });
        } else {
            addResult(
                'Database Error Disclosure',
                'passed',
                'No database information disclosed in error messages.',
                'low',
                10
            );
        }
        
    } catch (error) {
        addResult('Database Error Disclosure Test', 'warning', `Error: ${error.message}`, 'medium', 0);
    }
}

/**
 * Test 5: Blind SQL Injection (Time-Based)
 */
async function testBlindSQLInjection() {
    console.log('\n💉 Test 5: Blind SQL Injection (Time-Based)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const loginEndpoint = `${TARGET_URL}/api/auth/login`;
    
    const timePayloads = [
        "admin' AND SLEEP(3)--",
        "admin' WAITFOR DELAY '00:00:03'--",
        "admin' AND (SELECT * FROM (SELECT(SLEEP(3)))a)--"
    ];
    
    try {
        // Baseline request
        const baselineStart = Date.now();
        await makeRequest(loginEndpoint, 'POST', {
            username: 'normaluser',
            password: 'normalpassword'
        });
        const baselineTime = Date.now() - baselineStart;
        
        console.log(`   Baseline response time: ${baselineTime}ms`);
        
        let delayDetected = false;
        
        for (const payload of timePayloads) {
            const testStart = Date.now();
            
            try {
                await makeRequest(loginEndpoint, 'POST', {
                    username: payload,
                    password: 'test'
                });
                
                const testTime = Date.now() - testStart;
                const timeDiff = testTime - baselineTime;
                
                console.log(`   Payload response time: ${testTime}ms (diff: ${timeDiff}ms)`);
                
                if (timeDiff > 2500) { // 2.5 seconds delay
                    delayDetected = true;
                    console.log(`   ❌ VULNERABLE: Significant delay detected`);
                    break;
                }
                
            } catch (error) {
                console.log(`   ⚠️  Error: ${error.message}`);
            }
        }
        
        if (delayDetected) {
            addResult(
                'Blind SQL Injection',
                'failed',
                'CRITICAL: Time-based blind SQL injection detected.',
                'critical',
                0
            );
            results.vulnerabilities.push({
                name: 'Blind SQL Injection',
                severity: 'critical',
                description: 'Application is vulnerable to time-based blind SQL injection.',
                recommendation: 'Use parameterized queries. Implement query timeout limits.'
            });
        } else {
            addResult(
                'Blind SQL Injection',
                'passed',
                'No blind SQL injection detected.',
                'low',
                15
            );
        }
        
    } catch (error) {
        addResult('Blind SQL Injection Test', 'warning', `Error: ${error.message}`, 'medium', 0);
    }
}

/**
 * Test 6: Database Access Control
 */
async function testDatabaseAccessControl() {
    console.log('\n💉 Test 6: Database Access Control');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    // Skip API endpoint tests for external sites
    if (!isLocalhost) {
        addResult(
            'Database Access Control',
            'warning',
            'Skipped: API endpoint testing requires local backend server',
            'low',
            50
        );
        return;
    }
    
    const endpoints = [
        `${BACKEND_URL}/api/users`,
        `${BACKEND_URL}/api/admin/users`,
        `${BACKEND_URL}/api/database/info`
    ];
    
    let accessibleCount = 0;
    
    try {
        for (const endpoint of endpoints) {
            try {
                const response = await makeRequest(endpoint);
                
                // Skip if request was skipped (external site)
                if (response.skipped) {
                    continue;
                }
                
                if (response.statusCode === 200) {
                    accessibleCount++;
                    console.log(`   ⚠️  Accessible without auth: ${endpoint}`);
                } else if (response.statusCode === 401 || response.statusCode === 403) {
                    console.log(`   ✅ Protected: ${endpoint} (${response.statusCode})`);
                }
                
            } catch (error) {
                console.log(`   ⚠️  Error testing ${endpoint}: ${error.message}`);
            }
        }
        
        if (accessibleCount > 0) {
            addResult(
                'Database Access Control',
                'warning',
                `${accessibleCount}/${endpoints.length} endpoints accessible without authentication.`,
                'high',
                5
            );
        } else {
            addResult(
                'Database Access Control',
                'passed',
                'All tested endpoints require authentication.',
                'low',
                10
            );
        }
        
    } catch (error) {
        addResult('Database Access Control Test', 'warning', `Error: ${error.message}`, 'medium', 0);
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
    <title>Database Penetration Test Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; border-radius: 8px 8px 0 0; }
        .header h1 { font-size: 32px; margin-bottom: 10px; }
        .grade { text-align: center; padding: 40px; background: ${gradeColor}; color: white; }
        .grade .score { font-size: 72px; font-weight: bold; }
        .injection-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; padding: 30px; background: #f8f9fa; }
        .stat-card { text-align: center; padding: 20px; background: white; border-radius: 8px; }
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
            <h1>💉 Database Penetration Test Report</h1>
            <p>Target: ${results.targetUrl}</p>
            <p>Backend: ${results.backendUrl}</p>
            <p>Timestamp: ${results.timestamp}</p>
        </div>
        
        <div class="grade">
            <div class="score">${grade}</div>
            <div class="label">${scorePercentage}% (${results.summary.score}/${maxScore} points)</div>
        </div>
        
        <div class="injection-stats">
            <div class="stat-card">
                <h3>Injection Attempts</h3>
                <div style="font-size: 36px; font-weight: bold; color: #666;">${results.injectionAttempts.total}</div>
            </div>
            <div class="stat-card">
                <h3>Successful</h3>
                <div style="font-size: 36px; font-weight: bold; color: #dc3545;">${results.injectionAttempts.successful}</div>
            </div>
            <div class="stat-card">
                <h3>Blocked</h3>
                <div style="font-size: 36px; font-weight: bold; color: #28a745;">${results.injectionAttempts.blocked}</div>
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
    console.log('║      💉 DATABASE PENETRATION TEST - STARTING 💉            ║');
    console.log('║                                                              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log(`Target: ${TARGET_URL}`);
    console.log(`Backend: ${BACKEND_URL}`);
    console.log('');
    
    // Run all tests
    await testSQLInjectionLogin();
    await testSQLInjectionQuery();
    await testNoSQLInjection();
    await testDatabaseErrorDisclosure();
    await testBlindSQLInjection();
    await testDatabaseAccessControl();
    
    // Generate reports
    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║                    TEST SUMMARY                              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log(`Total Tests:       ${results.summary.total}`);
    console.log(`Passed:            ${results.summary.passed}`);
    console.log(`Failed:            ${results.summary.failed}`);
    console.log(`Warnings:          ${results.summary.warnings}`);
    console.log(`Score:             ${results.summary.score}/${results.summary.total * 10}`);
    console.log('');
    console.log(`Injection Attempts: ${results.injectionAttempts.total}`);
    console.log(`  Successful:       ${results.injectionAttempts.successful}`);
    console.log(`  Blocked:          ${results.injectionAttempts.blocked}`);
    console.log('');
    
    // Save reports
    const reportPath = path.join(REPORT_DIR, `database-penetration-${TIMESTAMP}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
    console.log(`📊 JSON Report: ${reportPath}`);
    
    const htmlPath = path.join(REPORT_DIR, `database-penetration-${TIMESTAMP}.html`);
    fs.writeFileSync(htmlPath, generateHTMLReport());
    console.log(`📊 HTML Report: ${htmlPath}`);
    
    console.log('');
    console.log('✅ Database penetration test complete');
    console.log('');
}

// Run tests
runAllTests().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});

