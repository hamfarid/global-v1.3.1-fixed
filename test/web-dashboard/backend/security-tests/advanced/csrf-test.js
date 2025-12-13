#!/usr/bin/env node

/**
 * CSRF (Cross-Site Request Forgery) Protection Test
 * 
 * Tests if the application properly implements CSRF protection mechanisms
 * 
 * Tests:
 * 1. CSRF Token Presence - Checks if forms include CSRF tokens
 * 2. CSRF Token Validation - Verifies tokens are validated on submission
 * 3. SameSite Cookie Attribute - Checks if cookies have SameSite attribute
 * 4. Referer Header Validation - Tests if Referer header is validated
 * 5. Custom Header Requirement - Checks for custom anti-CSRF headers
 * 6. Double Submit Cookie - Tests double submit cookie pattern
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

class CSRFTester {
    constructor(targetUrl) {
        this.targetUrl = targetUrl;
        this.results = {
            timestamp: new Date().toISOString(),
            target: targetUrl,
            tests: [],
            summary: {
                total: 0,
                passed: 0,
                failed: 0,
                warnings: 0
            },
            grade: '',
            score: 0
        };
    }

    async runAllTests() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║                                                              ║');
        console.log('║           🛡️  CSRF PROTECTION TEST SUITE 🛡️                ║');
        console.log('║                                                              ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');
        console.log(`Target: ${this.targetUrl}\n`);

        await this.testCSRFTokenPresence();
        await this.testCSRFTokenValidation();
        await this.testSameSiteCookie();
        await this.testRefererValidation();
        await this.testCustomHeaders();
        await this.testDoubleSubmitCookie();

        this.calculateScore();
        this.generateReports();
    }

    async makeRequest(url, options = {}) {
        return new Promise((resolve, reject) => {
            const urlObj = new URL(url);
            const protocol = urlObj.protocol === 'https:' ? https : http;

            const defaultOptions = {
                method: 'GET',
                headers: {
                    'User-Agent': 'CSRF-Security-Test/1.0'
                },
                timeout: 30000, // Increased to 30 seconds
                rejectUnauthorized: false
            };

            const requestOptions = {
                ...defaultOptions,
                ...options,
                hostname: urlObj.hostname,
                port: urlObj.port,
                path: urlObj.pathname + urlObj.search
            };

            const req = protocol.request(requestOptions, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    resolve({
                        statusCode: res.statusCode,
                        headers: res.headers,
                        body: data
                    });
                });
            });

            req.on('error', (error) => {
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

            if (options.body) {
                req.write(options.body);
            }

            req.end();
        });
    }

    async testCSRFTokenPresence() {
        console.log('🔍 Test 1: CSRF Token Presence in Forms');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const body = response.body;

            // Check for common CSRF token patterns
            const csrfPatterns = [
                /<input[^>]*name=["']_?csrf[-_]?token["'][^>]*>/i,
                /<input[^>]*name=["']authenticity[-_]?token["'][^>]*>/i,
                /<input[^>]*name=["']__RequestVerificationToken["'][^>]*>/i,
                /<meta[^>]*name=["']csrf-token["'][^>]*>/i,
                /X-CSRF-Token/i,
                /X-XSRF-Token/i
            ];

            let tokenFound = false;
            let tokenType = '';

            for (const pattern of csrfPatterns) {
                if (pattern.test(body)) {
                    tokenFound = true;
                    tokenType = pattern.source;
                    break;
                }
            }

            const hasForms = /<form/i.test(body);

            if (tokenFound) {
                this.addResult('CSRF Token Presence', 'PASS', 
                    `CSRF token found in page (${tokenType})`, 
                    'high');
            } else if (hasForms) {
                this.addResult('CSRF Token Presence', 'FAIL', 
                    'Forms found but no CSRF tokens detected', 
                    'critical');
            } else {
                this.addResult('CSRF Token Presence', 'WARNING', 
                    'No forms found on page to test', 
                    'low');
            }

        } catch (error) {
            this.addResult('CSRF Token Presence', 'ERROR', 
                `Test failed: ${error.message}`, 
                'medium');
        }
    }

    async testCSRFTokenValidation() {
        console.log('🔍 Test 2: CSRF Token Validation');
        
        try {
            // Try to submit a form without CSRF token
            const testEndpoints = [
                '/login',
                '/api/login',
                '/auth/login',
                '/user/login',
                '/account/login'
            ];

            let validationFound = false;

            for (const endpoint of testEndpoints) {
                try {
                    const fullUrl = new URL(endpoint, this.targetUrl).href;
                    const response = await this.makeRequest(fullUrl, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/x-www-form-urlencoded'
                        },
                        body: 'username=test&password=test'
                    });

                    // Check if request was rejected due to missing CSRF token
                    if (response.statusCode === 403 || 
                        response.statusCode === 400 ||
                        /csrf|token|forbidden/i.test(response.body)) {
                        validationFound = true;
                        this.addResult('CSRF Token Validation', 'PASS', 
                            `Endpoint ${endpoint} properly validates CSRF tokens`, 
                            'high');
                        break;
                    }
                } catch (error) {
                    // Endpoint might not exist, continue
                }
            }

            if (!validationFound) {
                this.addResult('CSRF Token Validation', 'WARNING', 
                    'Could not verify CSRF token validation (endpoints may not exist)', 
                    'medium');
            }

        } catch (error) {
            this.addResult('CSRF Token Validation', 'ERROR', 
                `Test failed: ${error.message}`, 
                'medium');
        }
    }

    async testSameSiteCookie() {
        console.log('🔍 Test 3: SameSite Cookie Attribute');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const setCookieHeaders = response.headers['set-cookie'] || [];

            if (setCookieHeaders.length === 0) {
                this.addResult('SameSite Cookie', 'WARNING', 
                    'No cookies set by server', 
                    'low');
                return;
            }

            let allHaveSameSite = true;
            let sameSiteStrict = false;
            let sameSiteLax = false;

            for (const cookie of setCookieHeaders) {
                if (/SameSite=Strict/i.test(cookie)) {
                    sameSiteStrict = true;
                } else if (/SameSite=Lax/i.test(cookie)) {
                    sameSiteLax = true;
                } else if (!/SameSite=/i.test(cookie)) {
                    allHaveSameSite = false;
                }
            }

            if (sameSiteStrict) {
                this.addResult('SameSite Cookie', 'PASS', 
                    'Cookies use SameSite=Strict (best protection)', 
                    'high');
            } else if (sameSiteLax && allHaveSameSite) {
                this.addResult('SameSite Cookie', 'PASS', 
                    'Cookies use SameSite=Lax (good protection)', 
                    'medium');
            } else if (!allHaveSameSite) {
                this.addResult('SameSite Cookie', 'FAIL', 
                    'Some cookies missing SameSite attribute', 
                    'high');
            }

        } catch (error) {
            this.addResult('SameSite Cookie', 'ERROR', 
                `Test failed: ${error.message}`, 
                'medium');
        }
    }

    async testRefererValidation() {
        console.log('🔍 Test 4: Referer Header Validation');
        
        try {
            const testEndpoints = [
                '/login',
                '/api/login',
                '/auth/login'
            ];

            let refererValidation = false;

            for (const endpoint of testEndpoints) {
                try {
                    const fullUrl = new URL(endpoint, this.targetUrl).href;
                    
                    // Try with invalid referer
                    const response = await this.makeRequest(fullUrl, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/x-www-form-urlencoded',
                            'Referer': 'https://evil-site.com/'
                        },
                        body: 'username=test&password=test'
                    });

                    if (response.statusCode === 403 || 
                        /referer|origin|forbidden/i.test(response.body)) {
                        refererValidation = true;
                        this.addResult('Referer Validation', 'PASS', 
                            'Server validates Referer header', 
                            'medium');
                        break;
                    }
                } catch (error) {
                    // Continue
                }
            }

            if (!refererValidation) {
                this.addResult('Referer Validation', 'WARNING', 
                    'Could not verify Referer validation (may not be implemented)', 
                    'low');
            }

        } catch (error) {
            this.addResult('Referer Validation', 'ERROR', 
                `Test failed: ${error.message}`, 
                'low');
        }
    }

    async testCustomHeaders() {
        console.log('🔍 Test 5: Custom Anti-CSRF Headers');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const body = response.body;

            // Check for custom header requirements in JavaScript
            const customHeaderPatterns = [
                /X-Requested-With.*XMLHttpRequest/i,
                /X-CSRF-Token/i,
                /X-XSRF-Token/i,
                /X-Custom-Header/i
            ];

            let customHeaderFound = false;

            for (const pattern of customHeaderPatterns) {
                if (pattern.test(body)) {
                    customHeaderFound = true;
                    this.addResult('Custom Headers', 'PASS', 
                        'Application uses custom anti-CSRF headers', 
                        'medium');
                    break;
                }
            }

            if (!customHeaderFound) {
                this.addResult('Custom Headers', 'INFO', 
                    'No custom anti-CSRF headers detected', 
                    'low');
            }

        } catch (error) {
            this.addResult('Custom Headers', 'ERROR', 
                `Test failed: ${error.message}`, 
                'low');
        }
    }

    async testDoubleSubmitCookie() {
        console.log('🔍 Test 6: Double Submit Cookie Pattern');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const setCookieHeaders = response.headers['set-cookie'] || [];
            const body = response.body;

            // Check if there's a CSRF cookie and matching token in form
            let csrfCookie = false;
            let csrfToken = false;

            for (const cookie of setCookieHeaders) {
                if (/csrf|xsrf/i.test(cookie)) {
                    csrfCookie = true;
                    break;
                }
            }

            if (/<input[^>]*csrf[^>]*>/i.test(body) || 
                /<meta[^>]*csrf[^>]*>/i.test(body)) {
                csrfToken = true;
            }

            if (csrfCookie && csrfToken) {
                this.addResult('Double Submit Cookie', 'PASS', 
                    'Double submit cookie pattern detected', 
                    'high');
            } else if (csrfCookie || csrfToken) {
                this.addResult('Double Submit Cookie', 'WARNING', 
                    'Partial double submit implementation', 
                    'medium');
            } else {
                this.addResult('Double Submit Cookie', 'INFO', 
                    'Double submit cookie pattern not used', 
                    'low');
            }

        } catch (error) {
            this.addResult('Double Submit Cookie', 'ERROR', 
                `Test failed: ${error.message}`, 
                'low');
        }
    }

    addResult(testName, status, message, severity) {
        const result = {
            test: testName,
            status: status,
            message: message,
            severity: severity,
            timestamp: new Date().toISOString()
        };

        this.results.tests.push(result);
        this.results.summary.total++;

        if (status === 'PASS') {
            this.results.summary.passed++;
            console.log(`  ✅ ${testName}: ${message}`);
        } else if (status === 'FAIL') {
            this.results.summary.failed++;
            console.log(`  ❌ ${testName}: ${message}`);
        } else if (status === 'WARNING') {
            this.results.summary.warnings++;
            console.log(`  ⚠️  ${testName}: ${message}`);
        } else if (status === 'INFO') {
            console.log(`  ℹ️  ${testName}: ${message}`);
        } else {
            console.log(`  ⚠️  ${testName}: ${message}`);
        }
    }

    calculateScore() {
        const { passed, failed, warnings, total } = this.results.summary;
        
        // Calculate score (passed tests + half credit for warnings)
        const score = ((passed + (warnings * 0.5)) / total) * 100;
        this.results.score = Math.round(score);

        // Assign grade
        if (score >= 90) this.results.grade = 'A+';
        else if (score >= 80) this.results.grade = 'A';
        else if (score >= 70) this.results.grade = 'B';
        else if (score >= 60) this.results.grade = 'C';
        else if (score >= 50) this.results.grade = 'D';
        else this.results.grade = 'F';

        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║                      TEST SUMMARY                            ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');
        console.log(`  Total Tests:    ${total}`);
        console.log(`  Passed:         ${passed} ✅`);
        console.log(`  Failed:         ${failed} ❌`);
        console.log(`  Warnings:       ${warnings} ⚠️`);
        console.log(`\n  Security Score: ${this.results.score}/100`);
        console.log(`  Grade:          ${this.results.grade}\n`);
    }

    generateReports() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const reportsDir = path.join(__dirname, '../../reports/comprehensive-scan');
        
        // Create reports directory if it doesn't exist
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }

        // Generate JSON report
        const jsonPath = path.join(reportsDir, `csrf-test-${timestamp}.json`);
        fs.writeFileSync(jsonPath, JSON.stringify(this.results, null, 2));
        console.log(`  📄 JSON Report: ${jsonPath}`);

        // Generate HTML report
        const htmlPath = path.join(reportsDir, `csrf-test-${timestamp}.html`);
        fs.writeFileSync(htmlPath, this.generateHTMLReport());
        console.log(`  📄 HTML Report: ${htmlPath}\n`);
    }

    generateHTMLReport() {
        const gradeColors = {
            'A+': '#00C851', 'A': '#2BBBAD', 'B': '#4285F4',
            'C': '#ffbb33', 'D': '#ff8800', 'F': '#ff4444'
        };

        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CSRF Protection Test Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); overflow: hidden; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; text-align: center; }
        .header h1 { font-size: 2.5em; margin-bottom: 10px; }
        .header p { font-size: 1.2em; opacity: 0.9; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; padding: 30px; }
        .summary-card { background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; border-left: 4px solid #667eea; }
        .summary-card h3 { color: #666; font-size: 0.9em; margin-bottom: 10px; text-transform: uppercase; }
        .summary-card .value { font-size: 2em; font-weight: bold; color: #333; }
        .grade-card { background: ${gradeColors[this.results.grade]}; color: white; border-left-color: ${gradeColors[this.results.grade]}; }
        .grade-card .value { font-size: 3em; }
        .tests { padding: 30px; }
        .test-item { background: #f8f9fa; margin-bottom: 15px; padding: 20px; border-radius: 8px; border-left: 4px solid #ddd; }
        .test-item.pass { border-left-color: #00C851; }
        .test-item.fail { border-left-color: #ff4444; }
        .test-item.warning { border-left-color: #ffbb33; }
        .test-item.info { border-left-color: #4285F4; }
        .test-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .test-name { font-weight: bold; font-size: 1.1em; }
        .test-status { padding: 5px 15px; border-radius: 20px; font-size: 0.85em; font-weight: bold; }
        .status-pass { background: #00C851; color: white; }
        .status-fail { background: #ff4444; color: white; }
        .status-warning { background: #ffbb33; color: white; }
        .status-info { background: #4285F4; color: white; }
        .test-message { color: #666; line-height: 1.6; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; border-top: 1px solid #ddd; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🛡️ CSRF Protection Test Report</h1>
            <p>Target: ${this.results.target}</p>
            <p>Generated: ${new Date(this.results.timestamp).toLocaleString()}</p>
        </div>

        <div class="summary">
            <div class="summary-card grade-card">
                <h3>Security Grade</h3>
                <div class="value">${this.results.grade}</div>
            </div>
            <div class="summary-card">
                <h3>Score</h3>
                <div class="value">${this.results.score}/100</div>
            </div>
            <div class="summary-card">
                <h3>Tests Passed</h3>
                <div class="value">${this.results.summary.passed}</div>
            </div>
            <div class="summary-card">
                <h3>Tests Failed</h3>
                <div class="value">${this.results.summary.failed}</div>
            </div>
            <div class="summary-card">
                <h3>Warnings</h3>
                <div class="value">${this.results.summary.warnings}</div>
            </div>
        </div>

        <div class="tests">
            <h2 style="margin-bottom: 20px;">Test Results</h2>
            ${this.results.tests.map(test => `
                <div class="test-item ${test.status.toLowerCase()}">
                    <div class="test-header">
                        <span class="test-name">${test.test}</span>
                        <span class="test-status status-${test.status.toLowerCase()}">${test.status}</span>
                    </div>
                    <div class="test-message">${test.message}</div>
                    <div style="margin-top: 10px; font-size: 0.85em; color: #999;">
                        Severity: ${test.severity} | ${new Date(test.timestamp).toLocaleString()}
                    </div>
                </div>
            `).join('')}
        </div>

        <div class="footer">
            <p>Generated by Ultimate Testing Suite v4.0</p>
            <p>CSRF Protection Test - Security Analysis</p>
        </div>
    </div>
</body>
</html>`;
    }
}

// Main execution
if (require.main === module) {
    const targetUrl = process.argv[2];

    if (!targetUrl) {
        console.error('Usage: node csrf-test.js <target-url>');
        console.error('Example: node csrf-test.js https://example.com');
        process.exit(1);
    }

    const tester = new CSRFTester(targetUrl);
    tester.runAllTests().catch(error => {
        console.error('Test execution failed:', error);
        process.exit(1);
    });
}

module.exports = CSRFTester;

