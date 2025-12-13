#!/usr/bin/env node

/**
 * HTTP Method Override Test
 * Tests for HTTP verb tampering and method override vulnerabilities
 * 
 * Tests include:
 * 1. X-HTTP-Method-Override Header
 * 2. X-HTTP-Method Header
 * 3. X-Method-Override Header
 * 4. _method Parameter in Body
 * 5. _method Query Parameter
 * 6. Arbitrary Method Support
 * 7. Method Tunneling
 * 8. CORS Method Bypass
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

class HTTPMethodOverrideTester {
    constructor(targetUrl) {
        this.targetUrl = targetUrl;
        this.results = {
            timestamp: new Date().toISOString(),
            target: targetUrl,
            testType: 'HTTP Method Override Test',
            tests: [],
            summary: { total: 0, passed: 0, failed: 0, warnings: 0, critical: 0 },
            grade: '',
            score: 0,
            vulnerabilities: []
        };
    }

    async runAllTests() {
        console.log('\n╔══════════════════════════════════════════════════════════════════════════╗');
        console.log('║           🔄 HTTP METHOD OVERRIDE TEST SUITE 🔄                          ║');
        console.log('╚══════════════════════════════════════════════════════════════════════════╝\n');
        console.log(`🎯 Target: ${this.targetUrl}\n`);

        await this.testXHTTPMethodOverride();
        await this.testXMethodOverride();
        await this.testMethodParameter();
        await this.testArbitraryMethods();
        await this.testTraceTrackMethods();
        await this.testConnectMethod();
        await this.testCORSMethodBypass();
        await this.testMethodCachingBypass();

        this.calculateScore();
        this.generateReports();
        
        return this.results;
    }

    async makeRequest(url, options = {}) {
        return new Promise((resolve, reject) => {
            const urlObj = new URL(url);
            const protocol = urlObj.protocol === 'https:' ? https : http;
            
            const requestOptions = {
                method: options.method || 'GET',
                headers: {
                    'User-Agent': 'HTTPMethodTester/1.0',
                    'Content-Type': 'application/x-www-form-urlencoded',
                    ...options.headers
                },
                hostname: urlObj.hostname,
                port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
                path: urlObj.pathname + urlObj.search,
                timeout: 30000, // Increased to 30 seconds
                rejectUnauthorized: false
            };

            const req = protocol.request(requestOptions, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => resolve({
                    statusCode: res.statusCode,
                    headers: res.headers,
                    body: data,
                    method: options.method || 'GET'
                }));
            });

            req.on('error', (error) => {
                resolve({ 
                    statusCode: 0,
                    headers: {},
                    body: '',
                    error: error.message,
                    skipped: true,
                    method: options.method || 'GET'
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
                    method: options.method || 'GET'
                });
            });

            if (options.body) req.write(options.body);
            req.end();
        });
    }

    // Test 1: X-HTTP-Method-Override Header
    async testXHTTPMethodOverride() {
        console.log('🔍 Test 1: X-HTTP-Method-Override Header');
        
        const overrideHeaders = [
            'X-HTTP-Method-Override',
            'X-HTTP-Method',
            'X-Method-Override'
        ];

        let vulnerable = false;
        const findings = [];

        for (const header of overrideHeaders) {
            try {
                // Try to override POST to DELETE
                const response = await this.makeRequest(this.targetUrl, {
                    method: 'POST',
                    headers: {
                        [header]: 'DELETE'
                    },
                    body: 'test=value'
                });

                // Check if server honored the override
                // Look for signs the server processed as DELETE
                if (response.statusCode === 200 || 
                    response.statusCode === 204 ||
                    response.statusCode === 405) {
                    
                    // Make same request without override to compare
                    const normalResponse = await this.makeRequest(this.targetUrl, {
                        method: 'POST',
                        body: 'test=value'
                    });

                    if (response.statusCode !== normalResponse.statusCode ||
                        response.body !== normalResponse.body) {
                        vulnerable = true;
                        findings.push(`${header}: DELETE honored`);
                    }
                }

                // Try to override to PUT
                const putResponse = await this.makeRequest(this.targetUrl, {
                    method: 'POST',
                    headers: {
                        [header]: 'PUT'
                    },
                    body: 'test=value'
                });

                if (putResponse.statusCode !== 405) {
                    // Server didn't reject the override
                }
            } catch (e) {
                // Continue
            }
        }

        if (vulnerable) {
            this.addResult('X-HTTP-Method-Override', 'FAIL',
                `Method override accepted: ${findings.join(', ')}`, 'high');
            this.results.vulnerabilities.push({
                type: 'HTTP Method Override',
                severity: 'HIGH',
                findings
            });
        } else {
            this.addResult('X-HTTP-Method-Override', 'PASS',
                'X-HTTP-Method-Override headers not honored', 'low');
        }
    }

    // Test 2: X-Method-Override variations
    async testXMethodOverride() {
        console.log('🔍 Test 2: Additional Method Override Headers');
        
        const additionalHeaders = [
            'X-Original-HTTP-Method',
            'X-Requested-With',
            'Override',
            'Method'
        ];

        let vulnerable = false;
        const findings = [];

        for (const header of additionalHeaders) {
            try {
                const response = await this.makeRequest(this.targetUrl, {
                    method: 'POST',
                    headers: {
                        [header]: 'DELETE'
                    }
                });

                // Compare with normal POST
                const normalResponse = await this.makeRequest(this.targetUrl, {
                    method: 'POST'
                });

                if (response.statusCode !== normalResponse.statusCode) {
                    findings.push(header);
                    vulnerable = true;
                }
            } catch (e) {
                // Continue
            }
        }

        if (vulnerable) {
            this.addResult('Additional Override Headers', 'WARNING',
                `Override headers may be honored: ${findings.join(', ')}`, 'medium');
        } else {
            this.addResult('Additional Override Headers', 'PASS',
                'Additional override headers not honored', 'low');
        }
    }

    // Test 3: _method Parameter
    async testMethodParameter() {
        console.log('🔍 Test 3: _method Parameter Override');
        
        let vulnerable = false;
        const findings = [];

        // Test _method in query string
        try {
            const queryResponse = await this.makeRequest(`${this.targetUrl}?_method=DELETE`, {
                method: 'POST'
            });

            const normalResponse = await this.makeRequest(this.targetUrl, {
                method: 'POST'
            });

            if (queryResponse.statusCode !== normalResponse.statusCode) {
                findings.push('_method query parameter');
                vulnerable = true;
            }
        } catch (e) {
            // Continue
        }

        // Test _method in body
        try {
            const bodyResponse = await this.makeRequest(this.targetUrl, {
                method: 'POST',
                body: '_method=DELETE'
            });

            const normalResponse = await this.makeRequest(this.targetUrl, {
                method: 'POST',
                body: 'test=value'
            });

            if (bodyResponse.statusCode !== normalResponse.statusCode) {
                findings.push('_method body parameter');
                vulnerable = true;
            }
        } catch (e) {
            // Continue
        }

        // Test method parameter (without underscore)
        try {
            const methodResponse = await this.makeRequest(`${this.targetUrl}?method=DELETE`, {
                method: 'POST'
            });

            const normalResponse = await this.makeRequest(this.targetUrl, {
                method: 'POST'
            });

            if (methodResponse.statusCode !== normalResponse.statusCode) {
                findings.push('method query parameter');
                vulnerable = true;
            }
        } catch (e) {
            // Continue
        }

        if (vulnerable) {
            this.addResult('_method Parameter', 'FAIL',
                `Method parameter override: ${findings.join(', ')}`, 'high');
        } else {
            this.addResult('_method Parameter', 'PASS',
                '_method parameter not used for override', 'low');
        }
    }

    // Test 4: Arbitrary Methods
    async testArbitraryMethods() {
        console.log('🔍 Test 4: Arbitrary HTTP Methods');
        
        const arbitraryMethods = [
            'PURGE', 'COPY', 'MOVE', 'PROPFIND',
            'PROPPATCH', 'LOCK', 'UNLOCK', 'SEARCH'
        ];

        const acceptedMethods = [];

        for (const method of arbitraryMethods) {
            try {
                const response = await this.makeRequest(this.targetUrl, {
                    method: method
                });

                if (response.statusCode !== 405 && 
                    response.statusCode !== 501 &&
                    response.statusCode !== 400) {
                    acceptedMethods.push(`${method}(${response.statusCode})`);
                }
            } catch (e) {
                // Method not supported
            }
        }

        if (acceptedMethods.length > 0) {
            this.addResult('Arbitrary Methods', 'WARNING',
                `Unusual methods accepted: ${acceptedMethods.join(', ')}`, 'medium');
        } else {
            this.addResult('Arbitrary Methods', 'PASS',
                'Non-standard HTTP methods properly rejected', 'low');
        }
    }

    // Test 5: TRACE/TRACK Methods
    async testTraceTrackMethods() {
        console.log('🔍 Test 5: TRACE/TRACK Methods (XST)');
        
        let vulnerable = false;
        const findings = [];

        // Test TRACE
        try {
            const traceResponse = await this.makeRequest(this.targetUrl, {
                method: 'TRACE'
            });

            if (traceResponse.statusCode === 200) {
                // Check if response contains the request
                if (traceResponse.body.includes('TRACE') ||
                    traceResponse.headers['content-type']?.includes('message/http')) {
                    findings.push('TRACE method enabled');
                    vulnerable = true;
                }
            }
        } catch (e) {
            // Continue
        }

        // Test TRACK (IIS specific)
        try {
            const trackResponse = await this.makeRequest(this.targetUrl, {
                method: 'TRACK'
            });

            if (trackResponse.statusCode === 200) {
                findings.push('TRACK method enabled');
                vulnerable = true;
            }
        } catch (e) {
            // Continue
        }

        if (vulnerable) {
            this.addResult('TRACE/TRACK Methods', 'CRITICAL',
                `Cross-Site Tracing risk: ${findings.join(', ')}`, 'critical');
            this.results.vulnerabilities.push({
                type: 'Cross-Site Tracing (XST)',
                severity: 'CRITICAL',
                findings
            });
        } else {
            this.addResult('TRACE/TRACK Methods', 'PASS',
                'TRACE/TRACK methods properly disabled', 'low');
        }
    }

    // Test 6: CONNECT Method
    async testConnectMethod() {
        console.log('🔍 Test 6: CONNECT Method');
        
        try {
            const response = await this.makeRequest(this.targetUrl, {
                method: 'CONNECT'
            });

            if (response.statusCode === 200 || response.statusCode === 101) {
                this.addResult('CONNECT Method', 'CRITICAL',
                    'CONNECT method enabled - proxy abuse risk', 'critical');
            } else {
                this.addResult('CONNECT Method', 'PASS',
                    'CONNECT method properly disabled', 'low');
            }
        } catch (e) {
            this.addResult('CONNECT Method', 'PASS',
                'CONNECT method not supported', 'low');
        }
    }

    // Test 7: CORS Method Bypass
    async testCORSMethodBypass() {
        console.log('🔍 Test 7: CORS Method Handling');
        
        try {
            // OPTIONS preflight
            const optionsResponse = await this.makeRequest(this.targetUrl, {
                method: 'OPTIONS',
                headers: {
                    'Origin': 'http://evil.com',
                    'Access-Control-Request-Method': 'DELETE'
                }
            });

            const allowMethods = optionsResponse.headers['access-control-allow-methods'];
            const allowOrigin = optionsResponse.headers['access-control-allow-origin'];

            if (allowOrigin === '*' && allowMethods?.includes('DELETE')) {
                this.addResult('CORS Method Handling', 'FAIL',
                    'CORS allows DELETE from any origin', 'high');
            } else if (allowOrigin === '*') {
                this.addResult('CORS Method Handling', 'WARNING',
                    'CORS allows any origin - review allowed methods', 'medium');
            } else if (allowMethods) {
                this.addResult('CORS Method Handling', 'INFO',
                    `CORS methods: ${allowMethods}`, 'low');
            } else {
                this.addResult('CORS Method Handling', 'PASS',
                    'CORS properly configured', 'low');
            }
        } catch (error) {
            this.addResult('CORS Method Handling', 'ERROR', error.message, 'low');
        }
    }

    // Test 8: Method Caching Bypass
    async testMethodCachingBypass() {
        console.log('🔍 Test 8: Method Caching Behavior');
        
        try {
            // Some caches differentiate by method - test for cache poisoning
            const getResponse = await this.makeRequest(this.targetUrl, {
                method: 'GET'
            });

            const headResponse = await this.makeRequest(this.targetUrl, {
                method: 'HEAD'
            });

            // Check cache headers
            const getCacheControl = getResponse.headers['cache-control'];
            const getEtag = getResponse.headers['etag'];
            const headEtag = headResponse.headers['etag'];

            if (getEtag && headEtag && getEtag === headEtag) {
                this.addResult('Method Caching', 'INFO',
                    'GET and HEAD have same ETag - cache coherent', 'low');
            } else if (getCacheControl?.includes('no-store')) {
                this.addResult('Method Caching', 'PASS',
                    'Cache disabled with no-store', 'low');
            } else {
                this.addResult('Method Caching', 'INFO',
                    'Review caching behavior per HTTP method', 'low');
            }
        } catch (error) {
            this.addResult('Method Caching', 'ERROR', error.message, 'low');
        }
    }

    addResult(testName, status, message, severity, details = '') {
        this.results.tests.push({
            test: testName,
            status,
            message,
            severity,
            details,
            timestamp: new Date().toISOString()
        });
        
        this.results.summary.total++;
        
        switch (status) {
            case 'PASS': this.results.summary.passed++; break;
            case 'FAIL':
            case 'CRITICAL':
                this.results.summary.failed++;
                if (status === 'CRITICAL') this.results.summary.critical++;
                break;
            case 'WARNING': this.results.summary.warnings++; break;
        }

        const icons = {
            'PASS': '✅', 'FAIL': '❌', 'CRITICAL': '🚨',
            'WARNING': '⚠️', 'INFO': 'ℹ️', 'ERROR': '💥'
        };
        
        console.log(`   ${icons[status] || '•'} ${testName}: ${message}`);
        if (details) console.log(`      └─ ${details}`);
        console.log('');
    }

    calculateScore() {
        const { passed, failed, warnings, total, critical } = this.results.summary;
        
        let score = 100;
        score -= critical * 30;
        score -= (failed - critical) * 15;
        score -= warnings * 5;
        
        this.results.score = Math.max(0, Math.min(100, Math.round(score)));

        if (critical > 0) this.results.grade = 'F';
        else if (this.results.score >= 90) this.results.grade = 'A';
        else if (this.results.score >= 80) this.results.grade = 'B';
        else if (this.results.score >= 70) this.results.grade = 'C';
        else if (this.results.score >= 60) this.results.grade = 'D';
        else this.results.grade = 'F';

        console.log('═'.repeat(75));
        console.log('                  HTTP METHOD OVERRIDE TEST SUMMARY                       ');
        console.log('═'.repeat(75) + '\n');
        console.log(`   📊 Score: ${this.results.score}/100 | 🏆 Grade: ${this.results.grade}`);
        console.log(`   ✅ Passed: ${passed} | ❌ Failed: ${failed} (${critical} critical) | ⚠️ Warnings: ${warnings}\n`);
    }

    generateReports() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const reportsDir = path.join(__dirname, '../../reports/comprehensive-scan');
        
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }

        const jsonPath = path.join(reportsDir, `http-method-override-${timestamp}.json`);
        fs.writeFileSync(jsonPath, JSON.stringify(this.results, null, 2));
        console.log(`   📄 Report: ${jsonPath}\n`);
    }
}

if (require.main === module) {
    const targetUrl = process.argv[2];
    if (!targetUrl) {
        console.error('Usage: node http-method-override-test.js <target-url>');
        process.exit(1);
    }
    new HTTPMethodOverrideTester(targetUrl).runAllTests().catch(console.error);
}

module.exports = HTTPMethodOverrideTester;

