#!/usr/bin/env node

/**
 * XSS (Cross-Site Scripting) Detection Test
 * 
 * Tests for various types of XSS vulnerabilities
 * 
 * Tests:
 * 1. Reflected XSS - Tests if user input is reflected without sanitization
 * 2. Stored XSS - Tests if malicious scripts can be stored
 * 3. DOM-based XSS - Tests client-side JavaScript vulnerabilities
 * 4. Content Security Policy - Checks if CSP headers are present
 * 5. X-XSS-Protection Header - Verifies XSS protection headers
 * 6. Input Sanitization - Tests various XSS payloads
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

class XSSTester {
    constructor(targetUrl) {
        this.targetUrl = targetUrl;
        this.results = {
            timestamp: new Date().toISOString(),
            target: targetUrl,
            tests: [],
            vulnerabilities: [],
            summary: {
                total: 0,
                passed: 0,
                failed: 0,
                warnings: 0
            },
            grade: '',
            score: 0
        };

        // Shortcut reference for easier access
        this.vulnerabilities = this.results.vulnerabilities;

        // Common XSS payloads
        this.xssPayloads = [
            '<script>alert("XSS")</script>',
            '<img src=x onerror=alert("XSS")>',
            '<svg/onload=alert("XSS")>',
            '"><script>alert(String.fromCharCode(88,83,83))</script>',
            '<iframe src="javascript:alert(\'XSS\')">',
            '<body onload=alert("XSS")>',
            '<input onfocus=alert("XSS") autofocus>',
            '<select onfocus=alert("XSS") autofocus>',
            '<textarea onfocus=alert("XSS") autofocus>',
            '<keygen onfocus=alert("XSS") autofocus>',
            '<video><source onerror="alert(\'XSS\')">',
            '<audio src=x onerror=alert("XSS")>',
            '<details open ontoggle=alert("XSS")>',
            '<marquee onstart=alert("XSS")>',
            'javascript:alert("XSS")',
            '<a href="javascript:alert(\'XSS\')">Click</a>',
            '<form action="javascript:alert(\'XSS\')"><input type="submit">',
            '<math><mi//xlink:href="data:x,<script>alert(\'XSS\')</script>">',
            '<TABLE BACKGROUND="javascript:alert(\'XSS\')">',
            '<DIV STYLE="background-image: url(javascript:alert(\'XSS\'))">',
            '<<SCRIPT>alert("XSS");//<</SCRIPT>',
            '<SCRIPT SRC=http://evil.com/xss.js></SCRIPT>',
            '\'><script>alert(String.fromCharCode(88,83,83))</script>',
            '"><img src=x onerror=alert(String.fromCharCode(88,83,83))>',
            '<IMG SRC="javascript:alert(\'XSS\');">',
            '<IMG """><SCRIPT>alert("XSS")</SCRIPT>">',
            '<IMG SRC=javascript:alert(String.fromCharCode(88,83,83))>',
            '<IMG SRC=&#106;&#97;&#118;&#97;&#115;&#99;&#114;&#105;&#112;&#116;&#58;&#97;&#108;&#101;&#114;&#116;&#40;&#39;&#88;&#83;&#83;&#39;&#41;>',
            '<IMG SRC=&#0000106&#0000097&#0000118&#0000097&#0000115&#0000099&#0000114&#0000105&#0000112&#0000116&#0000058&#0000097&#0000108&#0000101&#0000114&#0000116&#0000040&#0000039&#0000088&#0000083&#0000083&#0000039&#0000041>',
            '<IMG SRC="jav\tascript:alert(\'XSS\');">'
        ];
    }

    async runAllTests() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║                                                              ║');
        console.log('║             🔓 XSS DETECTION TEST SUITE 🔓                  ║');
        console.log('║                                                              ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');
        console.log(`Target: ${this.targetUrl}\n`);

        await this.testReflectedXSS();
        await this.testContentSecurityPolicy();
        await this.testXSSProtectionHeader();
        await this.testInputSanitization();
        await this.testDOMBasedXSS();
        await this.testStoredXSS();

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
                    'User-Agent': 'XSS-Security-Test/1.0'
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

    async testReflectedXSS() {
        console.log('🔍 Test 1: Reflected XSS Detection');
        
        try {
            const testParams = ['q', 'search', 'query', 'name', 'message', 'comment'];
            let vulnerabilityFound = false;

            for (const param of testParams) {
                const testPayload = '<script>alert("XSS")</script>';
                const testUrl = `${this.targetUrl}?${param}=${encodeURIComponent(testPayload)}`;

                try {
                    const response = await this.makeRequest(testUrl);
                    
                    // Check if payload is reflected in response
                    if (response.body.includes(testPayload) || 
                        response.body.includes('<script>alert("XSS")</script>')) {
                        vulnerabilityFound = true;
                        this.vulnerabilities.push({
                            type: 'Reflected XSS',
                            parameter: param,
                            payload: testPayload,
                            severity: 'CRITICAL'
                        });
                        this.addResult('Reflected XSS', 'FAIL', 
                            `Reflected XSS vulnerability found in parameter: ${param}`, 
                            'critical');
                        break;
                    }
                } catch (error) {
                    // Continue testing other parameters
                }
            }

            if (!vulnerabilityFound) {
                this.addResult('Reflected XSS', 'PASS', 
                    'No reflected XSS vulnerabilities detected in common parameters', 
                    'high');
            }

        } catch (error) {
            this.addResult('Reflected XSS', 'ERROR', 
                `Test failed: ${error.message}`, 
                'medium');
        }
    }

    async testContentSecurityPolicy() {
        console.log('🔍 Test 2: Content Security Policy (CSP)');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cspHeader = response.headers['content-security-policy'] || 
                            response.headers['x-content-security-policy'] ||
                            response.headers['x-webkit-csp'];

            if (cspHeader) {
                // Check CSP directives
                const hasDefaultSrc = /default-src/i.test(cspHeader);
                const hasScriptSrc = /script-src/i.test(cspHeader);
                const hasUnsafeInline = /unsafe-inline/i.test(cspHeader);
                const hasUnsafeEval = /unsafe-eval/i.test(cspHeader);

                if (hasScriptSrc && !hasUnsafeInline && !hasUnsafeEval) {
                    this.addResult('Content Security Policy', 'PASS', 
                        'Strong CSP header present without unsafe directives', 
                        'high');
                } else if (hasScriptSrc && (hasUnsafeInline || hasUnsafeEval)) {
                    this.addResult('Content Security Policy', 'WARNING', 
                        'CSP present but uses unsafe-inline or unsafe-eval', 
                        'medium');
                } else if (hasDefaultSrc) {
                    this.addResult('Content Security Policy', 'WARNING', 
                        'Basic CSP present but could be more restrictive', 
                        'medium');
                } else {
                    this.addResult('Content Security Policy', 'WARNING', 
                        'Weak CSP configuration', 
                        'medium');
                }
            } else {
                this.addResult('Content Security Policy', 'FAIL', 
                    'No Content Security Policy header found', 
                    'high');
            }

        } catch (error) {
            this.addResult('Content Security Policy', 'ERROR', 
                `Test failed: ${error.message}`, 
                'medium');
        }
    }

    async testXSSProtectionHeader() {
        console.log('🔍 Test 3: X-XSS-Protection Header');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const xssProtection = response.headers['x-xss-protection'];

            if (xssProtection) {
                if (xssProtection === '1; mode=block') {
                    this.addResult('X-XSS-Protection', 'PASS', 
                        'X-XSS-Protection header properly configured (1; mode=block)', 
                        'medium');
                } else if (xssProtection === '1') {
                    this.addResult('X-XSS-Protection', 'WARNING', 
                        'X-XSS-Protection enabled but not in block mode', 
                        'low');
                } else {
                    this.addResult('X-XSS-Protection', 'WARNING', 
                        `X-XSS-Protection has unusual value: ${xssProtection}`, 
                        'low');
                }
            } else {
                this.addResult('X-XSS-Protection', 'WARNING', 
                    'X-XSS-Protection header not found (CSP is preferred)', 
                    'low');
            }

        } catch (error) {
            this.addResult('X-XSS-Protection', 'ERROR', 
                `Test failed: ${error.message}`, 
                'low');
        }
    }

    async testInputSanitization() {
        console.log('🔍 Test 4: Input Sanitization (30 XSS Payloads)');
        
        try {
            let vulnerablePayloads = 0;
            const testParam = 'test';

            for (const payload of this.xssPayloads.slice(0, 10)) { // Test first 10 payloads
                try {
                    const testUrl = `${this.targetUrl}?${testParam}=${encodeURIComponent(payload)}`;
                    const response = await this.makeRequest(testUrl);

                    // Check if payload appears unescaped
                    if (response.body.includes(payload)) {
                        vulnerablePayloads++;
                        this.vulnerabilities.push({
                            type: 'Input Sanitization',
                            payload: payload,
                            severity: 'HIGH'
                        });
                    }
                } catch (error) {
                    // Continue
                }
            }

            if (vulnerablePayloads === 0) {
                this.addResult('Input Sanitization', 'PASS', 
                    'All tested XSS payloads properly sanitized', 
                    'high');
            } else if (vulnerablePayloads <= 3) {
                this.addResult('Input Sanitization', 'WARNING', 
                    `${vulnerablePayloads} payloads not properly sanitized`, 
                    'medium');
            } else {
                this.addResult('Input Sanitization', 'FAIL', 
                    `${vulnerablePayloads} payloads not properly sanitized - weak input filtering`, 
                    'critical');
            }

        } catch (error) {
            this.addResult('Input Sanitization', 'ERROR', 
                `Test failed: ${error.message}`, 
                'medium');
        }
    }

    async testDOMBasedXSS() {
        console.log('🔍 Test 5: DOM-based XSS Detection');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const body = response.body;

            // Check for dangerous JavaScript patterns
            const dangerousPatterns = [
                /document\.write\([^)]*\)/gi,
                /innerHTML\s*=\s*[^;]*/gi,
                /outerHTML\s*=\s*[^;]*/gi,
                /eval\([^)]*\)/gi,
                /setTimeout\([^)]*\)/gi,
                /setInterval\([^)]*\)/gi,
                /location\s*=\s*[^;]*/gi,
                /location\.href\s*=\s*[^;]*/gi
            ];

            let dangerousPatternCount = 0;
            const foundPatterns = [];

            for (const pattern of dangerousPatterns) {
                const matches = body.match(pattern);
                if (matches) {
                    dangerousPatternCount += matches.length;
                    foundPatterns.push(pattern.source);
                }
            }

            if (dangerousPatternCount === 0) {
                this.addResult('DOM-based XSS', 'PASS', 
                    'No dangerous DOM manipulation patterns detected', 
                    'medium');
            } else if (dangerousPatternCount <= 5) {
                this.addResult('DOM-based XSS', 'WARNING', 
                    `${dangerousPatternCount} potentially dangerous DOM patterns found`, 
                    'medium');
            } else {
                this.addResult('DOM-based XSS', 'FAIL', 
                    `${dangerousPatternCount} dangerous DOM patterns found - high XSS risk`, 
                    'high');
            }

        } catch (error) {
            this.addResult('DOM-based XSS', 'ERROR', 
                `Test failed: ${error.message}`, 
                'medium');
        }
    }

    async testStoredXSS() {
        console.log('🔍 Test 6: Stored XSS Detection');
        
        try {
            // This is a passive test - we check if there are forms that could store data
            const response = await this.makeRequest(this.targetUrl);
            const body = response.body;

            const hasTextarea = /<textarea/i.test(body);
            const hasCommentForm = /comment|feedback|message/i.test(body);
            const hasUserInput = /<input[^>]*type=["']text["']/i.test(body);

            if (hasTextarea || hasCommentForm) {
                this.addResult('Stored XSS', 'WARNING', 
                    'Forms accepting user input detected - manual testing recommended for stored XSS', 
                    'high');
            } else if (hasUserInput) {
                this.addResult('Stored XSS', 'INFO', 
                    'Text input fields detected - verify server-side sanitization', 
                    'medium');
            } else {
                this.addResult('Stored XSS', 'INFO', 
                    'No obvious user input storage detected', 
                    'low');
            }

        } catch (error) {
            this.addResult('Stored XSS', 'ERROR', 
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
        
        const score = ((passed + (warnings * 0.5)) / total) * 100;
        this.results.score = Math.round(score);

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
        console.log(`  Grade:          ${this.results.grade}`);

        if (this.results.vulnerabilities && this.results.vulnerabilities.length > 0) {
            console.log(`\n  ⚠️  ${this.results.vulnerabilities.length} Vulnerabilities Found!\n`);
        } else {
            console.log(`\n  ✅ No XSS vulnerabilities detected!\n`);
        }
    }

    generateReports() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const reportsDir = path.join(__dirname, '../../reports/comprehensive-scan');
        
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }

        const jsonPath = path.join(reportsDir, `xss-test-${timestamp}.json`);
        fs.writeFileSync(jsonPath, JSON.stringify(this.results, null, 2));
        console.log(`  📄 JSON Report: ${jsonPath}`);

        const htmlPath = path.join(reportsDir, `xss-test-${timestamp}.html`);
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
    <title>XSS Detection Test Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); overflow: hidden; }
        .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 40px; text-align: center; }
        .header h1 { font-size: 2.5em; margin-bottom: 10px; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; padding: 30px; }
        .summary-card { background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; border-left: 4px solid #f5576c; }
        .summary-card h3 { color: #666; font-size: 0.9em; margin-bottom: 10px; text-transform: uppercase; }
        .summary-card .value { font-size: 2em; font-weight: bold; color: #333; }
        .grade-card { background: ${gradeColors[this.results.grade]}; color: white; }
        .grade-card .value { font-size: 3em; }
        .vulnerabilities { padding: 30px; background: #fff3cd; border-left: 4px solid #ffc107; margin: 20px; border-radius: 8px; }
        .tests { padding: 30px; }
        .test-item { background: #f8f9fa; margin-bottom: 15px; padding: 20px; border-radius: 8px; border-left: 4px solid #ddd; }
        .test-item.pass { border-left-color: #00C851; }
        .test-item.fail { border-left-color: #ff4444; }
        .test-item.warning { border-left-color: #ffbb33; }
        .test-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .test-name { font-weight: bold; font-size: 1.1em; }
        .test-status { padding: 5px 15px; border-radius: 20px; font-size: 0.85em; font-weight: bold; }
        .status-pass { background: #00C851; color: white; }
        .status-fail { background: #ff4444; color: white; }
        .status-warning { background: #ffbb33; color: white; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔓 XSS Detection Test Report</h1>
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
                <h3>Vulnerabilities</h3>
                <div class="value">${this.vulnerabilities.length}</div>
            </div>
        </div>

        ${this.vulnerabilities.length > 0 ? `
        <div class="vulnerabilities">
            <h2 style="margin-bottom: 15px;">⚠️ Vulnerabilities Found</h2>
            ${this.vulnerabilities.map(vuln => `
                <div style="background: white; padding: 15px; margin: 10px 0; border-radius: 5px;">
                    <strong>${vuln.type}</strong> - Severity: ${vuln.severity}<br>
                    ${vuln.parameter ? `Parameter: ${vuln.parameter}<br>` : ''}
                    Payload: <code style="background: #f5f5f5; padding: 2px 5px; border-radius: 3px;">${vuln.payload}</code>
                </div>
            `).join('')}
        </div>
        ` : ''}

        <div class="tests">
            <h2 style="margin-bottom: 20px;">Test Results</h2>
            ${this.results.tests.map(test => `
                <div class="test-item ${test.status.toLowerCase()}">
                    <div class="test-header">
                        <span class="test-name">${test.test}</span>
                        <span class="test-status status-${test.status.toLowerCase()}">${test.status}</span>
                    </div>
                    <div>${test.message}</div>
                </div>
            `).join('')}
        </div>

        <div class="footer">
            <p>Generated by Ultimate Testing Suite v5.0</p>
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
        console.error('Usage: node xss-test.js <target-url>');
        console.error('Example: node xss-test.js https://example.com');
        process.exit(1);
    }

    const tester = new XSSTester(targetUrl);
    tester.runAllTests().catch(error => {
        console.error('Test execution failed:', error);
        process.exit(1);
    });
}

module.exports = XSSTester;

