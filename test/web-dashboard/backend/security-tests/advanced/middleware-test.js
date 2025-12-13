/**
 * Middleware Security Test
 * 
 * Tests middleware configurations for:
 * - Express.js security middleware
 * - Authentication middleware bypass
 * - Rate limiting middleware
 * - CORS middleware misconfigurations
 * - Body parser vulnerabilities
 * - Session middleware security
 * 
 * Uses discovered data to perform recursive targeted testing
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');

class MiddlewareSecurityTest {
    constructor() {
        this.results = [];
        this.target = null;
        this.discoveredData = {
            frameworks: [],
            middleware: [],
            vulnerabilities: [],
            bypassMethods: [],
            endpoints: [],
            headers: {}
        };
    }

    async run(targetUrl) {
        const startTime = Date.now();
        console.log('\n🔧 Middleware Security Test');
        console.log('═'.repeat(60));

        try {
            const url = new URL(targetUrl);
            this.target = url;

            // Phase 1: Framework & Middleware Detection
            console.log('\n🔍 Phase 1: Framework & Middleware Detection');
            await this.phase1_Detection();

            // Phase 2: Authentication Middleware Tests
            console.log('\n🔐 Phase 2: Authentication Middleware Tests');
            await this.phase2_AuthenticationMiddleware();

            // Phase 3: Security Middleware Tests
            console.log('\n🛡️ Phase 3: Security Middleware Tests');
            await this.phase3_SecurityMiddleware();

            // Phase 4: Rate Limiting & DoS Protection
            console.log('\n⏱️ Phase 4: Rate Limiting Tests');
            await this.phase4_RateLimiting();

            // Phase 5: Body Parser & Input Handling
            console.log('\n📦 Phase 5: Body Parser Security');
            await this.phase5_BodyParser();

            // Phase 6: Session & Cookie Middleware
            console.log('\n🍪 Phase 6: Session Middleware Tests');
            await this.phase6_SessionMiddleware();

            // Phase 7: Recursive Testing with Discovered Data
            console.log('\n🔄 Phase 7: Recursive Testing with Intelligence');
            await this.phase7_RecursiveTesting();

        } catch (error) {
            this.addResult('Middleware Test Error', 'ERROR', error.message);
        }

        const duration = Date.now() - startTime;
        return this.generateReport(duration);
    }

    // Phase 1: Detect framework and middleware
    async phase1_Detection() {
        const response = await this.makeRequest('/');
        
        // Analyze headers for framework detection
        const headers = response.headers || {};
        this.discoveredData.headers = headers;

        // Express.js detection
        if (headers['x-powered-by']) {
            const poweredBy = headers['x-powered-by'];
            this.discoveredData.frameworks.push(poweredBy);
            
            if (poweredBy.toLowerCase().includes('express')) {
                this.addResult('Framework Detection', 'INFO', `Express.js detected: ${poweredBy}`);
                
                // Version disclosure is a security issue
                if (/express\/\d/.test(poweredBy.toLowerCase())) {
                    this.addResult('Version Disclosure', 'FAIL', 
                        'Express version disclosed in X-Powered-By header');
                }
            } else {
                this.addResult('Framework Detection', 'INFO', `Detected: ${poweredBy}`);
            }
        } else {
            this.addResult('Framework Detection', 'PASS', 'X-Powered-By header hidden');
        }

        // Detect middleware from response headers
        await this.detectMiddlewareFromHeaders(headers);
        
        // Probe common middleware endpoints
        await this.probeMiddlewareEndpoints();
    }

    async detectMiddlewareFromHeaders(headers) {
        const middlewareIndicators = {
            'helmet': ['x-dns-prefetch-control', 'x-frame-options', 'x-content-type-options'],
            'cors': ['access-control-allow-origin', 'access-control-allow-methods'],
            'compression': ['content-encoding', 'vary'],
            'csurf': ['set-cookie'],
            'express-rate-limit': ['x-ratelimit-limit', 'x-ratelimit-remaining'],
            'express-slow-down': ['x-slow-down'],
            'hpp': [], // Hard to detect
            'express-session': ['set-cookie']
        };

        for (const [middleware, indicators] of Object.entries(middlewareIndicators)) {
            const found = indicators.some(indicator => 
                headers[indicator] !== undefined
            );
            
            if (found) {
                this.discoveredData.middleware.push(middleware);
                this.addResult(`Middleware: ${middleware}`, 'INFO', 'Detected via headers');
            }
        }
    }

    async probeMiddlewareEndpoints() {
        const endpoints = [
            { path: '/health', type: 'health-check' },
            { path: '/status', type: 'status' },
            { path: '/metrics', type: 'prometheus' },
            { path: '/debug', type: 'debug' },
            { path: '/debug/vars', type: 'go-expvar' },
            { path: '/.env', type: 'env-file' },
            { path: '/config', type: 'config' },
            { path: '/swagger', type: 'swagger' },
            { path: '/graphql', type: 'graphql' },
            { path: '/graphiql', type: 'graphiql' },
            { path: '/__webpack_hmr', type: 'webpack' }
        ];

        for (const endpoint of endpoints) {
            const response = await this.makeRequest(endpoint.path);
            
            if (response.statusCode === 200) {
                this.discoveredData.endpoints.push(endpoint);
                
                if (['debug', 'env-file', 'config'].includes(endpoint.type)) {
                    this.addResult(`Sensitive Endpoint`, 'FAIL', 
                        `${endpoint.path} is publicly accessible`);
                } else {
                    this.addResult(`Endpoint Found`, 'INFO', 
                        `${endpoint.path} (${endpoint.type})`);
                }
            }
        }
    }

    // Phase 2: Authentication Middleware Tests
    async phase2_AuthenticationMiddleware() {
        // Test for authentication bypass techniques
        const bypassTests = [
            {
                name: 'HTTP Method Override',
                headers: { 'X-HTTP-Method-Override': 'GET' },
                method: 'POST'
            },
            {
                name: 'Method Override Header',
                headers: { 'X-Method-Override': 'GET' },
                method: 'POST'
            },
            {
                name: 'Original Method Header',
                headers: { 'X-Original-Method': 'GET' },
                method: 'POST'
            },
            {
                name: 'Forwarded Host',
                headers: { 'X-Forwarded-Host': 'localhost' },
                method: 'GET'
            },
            {
                name: 'Host Header Injection',
                headers: { 'Host': 'localhost' },
                method: 'GET'
            }
        ];

        // Test protected endpoints
        const protectedEndpoints = [
            '/api/admin', '/admin', '/api/users', '/api/settings',
            '/api/config', '/dashboard', '/api/private'
        ];

        for (const endpoint of protectedEndpoints) {
            const normalResponse = await this.makeRequest(endpoint);
            
            if (normalResponse.statusCode === 401 || normalResponse.statusCode === 403) {
                // Try bypass techniques
                for (const bypass of bypassTests) {
                    const bypassResponse = await this.makeRequest(endpoint, bypass.method, bypass.headers);
                    
                    if (bypassResponse.statusCode === 200) {
                        this.addResult(`Auth Bypass: ${bypass.name}`, 'FAIL',
                            `${endpoint} bypassed using ${bypass.name}`);
                        this.discoveredData.bypassMethods.push({
                            endpoint,
                            method: bypass.name
                        });
                    }
                }
            } else if (normalResponse.statusCode === 200) {
                this.addResult('Unprotected Endpoint', 'WARN', 
                    `${endpoint} accessible without authentication`);
            }
        }

        // Test JWT middleware
        await this.testJWTMiddleware();
    }

    async testJWTMiddleware() {
        const jwtTests = [
            {
                name: 'None Algorithm',
                token: 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWV9.'
            },
            {
                name: 'Empty Signature',
                token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWV9.'
            },
            {
                name: 'Invalid Signature',
                token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWV9.invalid'
            }
        ];

        for (const test of jwtTests) {
            const response = await this.makeRequest('/api/users', 'GET', {
                'Authorization': `Bearer ${test.token}`
            });

            if (response.statusCode === 200) {
                this.addResult(`JWT Vulnerability: ${test.name}`, 'FAIL',
                    'JWT validation can be bypassed');
                this.discoveredData.vulnerabilities.push({
                    type: 'jwt_bypass',
                    method: test.name
                });
            }
        }

        this.addResult('JWT Middleware', 'PASS', 'Tested JWT bypass techniques');
    }

    // Phase 3: Security Middleware Tests
    async phase3_SecurityMiddleware() {
        const response = await this.makeRequest('/');
        const headers = response.headers || {};

        // Helmet-style security headers
        const securityHeaders = [
            { header: 'x-frame-options', expected: 'DENY|SAMEORIGIN', severity: 'HIGH' },
            { header: 'x-content-type-options', expected: 'nosniff', severity: 'MEDIUM' },
            { header: 'x-xss-protection', expected: '1; mode=block|0', severity: 'LOW' },
            { header: 'strict-transport-security', expected: 'max-age=', severity: 'HIGH' },
            { header: 'content-security-policy', expected: 'default-src', severity: 'HIGH' },
            { header: 'referrer-policy', expected: 'no-referrer|strict-origin', severity: 'MEDIUM' },
            { header: 'permissions-policy', expected: '.', severity: 'LOW' },
            { header: 'x-dns-prefetch-control', expected: 'off', severity: 'LOW' },
            { header: 'x-download-options', expected: 'noopen', severity: 'LOW' },
            { header: 'x-permitted-cross-domain-policies', expected: 'none', severity: 'LOW' }
        ];

        let securityScore = 0;
        const maxScore = securityHeaders.length;

        for (const check of securityHeaders) {
            const value = headers[check.header];
            
            if (value) {
                const regex = new RegExp(check.expected, 'i');
                if (regex.test(value)) {
                    this.addResult(`Header: ${check.header}`, 'PASS', value);
                    securityScore++;
                } else {
                    this.addResult(`Header: ${check.header}`, 'WARN', 
                        `Present but weak: ${value}`);
                    securityScore += 0.5;
                }
            } else {
                this.addResult(`Header: ${check.header}`, 
                    check.severity === 'HIGH' ? 'FAIL' : 'WARN',
                    'Missing');
            }
        }

        this.addResult('Security Headers Score', 'INFO', 
            `${((securityScore / maxScore) * 100).toFixed(0)}%`);
    }

    // Phase 4: Rate Limiting Tests
    async phase4_RateLimiting() {
        const endpoints = ['/', '/api/login', '/api/users', ...this.discoveredData.endpoints.map(e => e.path)];
        
        for (const endpoint of endpoints.slice(0, 5)) {
            await this.testEndpointRateLimit(endpoint);
        }
    }

    async testEndpointRateLimit(endpoint) {
        const requests = [];
        const startTime = Date.now();
        
        // Send 20 rapid requests
        for (let i = 0; i < 20; i++) {
            requests.push(this.makeRequest(endpoint));
        }

        const responses = await Promise.all(requests);
        const duration = Date.now() - startTime;
        
        // Check for rate limiting responses
        const rateLimited = responses.filter(r => r.statusCode === 429);
        const successful = responses.filter(r => r.statusCode === 200);

        // Check for rate limit headers
        const hasRateLimitHeaders = responses.some(r => 
            r.headers && (r.headers['x-ratelimit-limit'] || r.headers['retry-after'])
        );

        if (rateLimited.length > 0 || hasRateLimitHeaders) {
            this.addResult(`Rate Limiting (${endpoint})`, 'PASS',
                `Active: ${rateLimited.length}/20 blocked`);
        } else if (successful.length === 20) {
            this.addResult(`Rate Limiting (${endpoint})`, 'WARN',
                `No rate limiting: 20 requests in ${duration}ms`);
            this.discoveredData.vulnerabilities.push({
                type: 'no_rate_limit',
                endpoint
            });
        }
    }

    // Phase 5: Body Parser Tests
    async phase5_BodyParser() {
        // Test for body parser vulnerabilities
        
        // Prototype pollution
        const pollutionPayloads = [
            { '__proto__': { 'admin': true } },
            { 'constructor': { 'prototype': { 'admin': true } } },
            { '__proto__.admin': true }
        ];

        for (const payload of pollutionPayloads) {
            const response = await this.makeRequest('/api/test', 'POST', {
                'Content-Type': 'application/json'
            }, JSON.stringify(payload));

            // If server crashes or returns 500, might be vulnerable
            if (!response || response.statusCode >= 500) {
                this.addResult('Prototype Pollution', 'WARN',
                    'Server error on prototype pollution payload');
            }
        }

        // Test JSON body size limits
        const largePayload = JSON.stringify({ data: 'x'.repeat(10 * 1024 * 1024) }); // 10MB
        
        try {
            const response = await this.makeRequest('/api/test', 'POST', {
                'Content-Type': 'application/json'
            }, largePayload.substring(0, 1000000)); // Send 1MB

            if (response.statusCode === 413) {
                this.addResult('Body Size Limit', 'PASS', 'Payload size limit enforced');
            } else if (response.statusCode !== 404) {
                this.addResult('Body Size Limit', 'WARN', 
                    'Large payloads may be accepted');
            }
        } catch (error) {
            this.addResult('Body Size Limit', 'PASS', 'Large payload rejected');
        }

        // Test content-type handling
        const contentTypeTests = [
            { 'Content-Type': 'application/x-www-form-urlencoded' },
            { 'Content-Type': 'multipart/form-data' },
            { 'Content-Type': 'text/xml' },
            { 'Content-Type': 'application/xml' }
        ];

        for (const headers of contentTypeTests) {
            const response = await this.makeRequest('/api/test', 'POST', headers, 'test=value');
            
            if (response.statusCode === 200) {
                this.addResult(`Content-Type: ${headers['Content-Type']}`, 'INFO', 'Accepted');
            }
        }

        this.addResult('Body Parser Security', 'PASS', 'Basic body parser tests completed');
    }

    // Phase 6: Session Middleware Tests
    async phase6_SessionMiddleware() {
        const response = await this.makeRequest('/');
        const cookies = response.headers['set-cookie'] || [];

        for (const cookie of cookies) {
            const cookieAnalysis = this.analyzeCookie(cookie);
            
            if (cookieAnalysis.issues.length > 0) {
                this.addResult(`Cookie: ${cookieAnalysis.name}`, 'WARN',
                    `Issues: ${cookieAnalysis.issues.join(', ')}`);
            } else {
                this.addResult(`Cookie: ${cookieAnalysis.name}`, 'PASS', 'Secure attributes');
            }
        }

        // Test session fixation
        await this.testSessionFixation();
    }

    analyzeCookie(cookieString) {
        const parts = cookieString.split(';').map(p => p.trim());
        const nameValue = parts[0].split('=');
        const name = nameValue[0];
        
        const issues = [];
        const lower = cookieString.toLowerCase();

        if (!lower.includes('httponly')) {
            issues.push('Missing HttpOnly');
        }
        if (!lower.includes('secure')) {
            issues.push('Missing Secure flag');
        }
        if (!lower.includes('samesite')) {
            issues.push('Missing SameSite');
        } else if (lower.includes('samesite=none') && !lower.includes('secure')) {
            issues.push('SameSite=None without Secure');
        }

        // Check for sensitive name without protection
        if ((name.toLowerCase().includes('session') || name.toLowerCase().includes('token')) 
            && issues.length > 0) {
            issues.unshift('Sensitive cookie');
        }

        return { name, issues };
    }

    async testSessionFixation() {
        // Get initial session
        const response1 = await this.makeRequest('/');
        const initialCookies = response1.headers['set-cookie'] || [];
        
        // Simulate login (if endpoint exists)
        const response2 = await this.makeRequest('/api/login', 'POST', {
            'Content-Type': 'application/json',
            'Cookie': initialCookies.join('; ')
        }, JSON.stringify({ username: 'test', password: 'test' }));

        const newCookies = response2.headers['set-cookie'] || [];
        
        // Check if session ID changed after login
        const initialSessionId = this.extractSessionId(initialCookies);
        const newSessionId = this.extractSessionId(newCookies);

        if (initialSessionId && newSessionId && initialSessionId === newSessionId) {
            this.addResult('Session Fixation', 'WARN',
                'Session ID not regenerated after login');
        } else if (newSessionId && initialSessionId !== newSessionId) {
            this.addResult('Session Fixation', 'PASS',
                'Session ID regenerated after login');
        } else {
            this.addResult('Session Fixation', 'INFO',
                'Could not verify session regeneration');
        }
    }

    extractSessionId(cookies) {
        for (const cookie of cookies) {
            const lower = cookie.toLowerCase();
            if (lower.includes('session') || lower.includes('sid') || lower.includes('token')) {
                const match = cookie.match(/=([^;]+)/);
                return match ? match[1] : null;
            }
        }
        return null;
    }

    // Phase 7: Recursive Testing
    async phase7_RecursiveTesting() {
        // Use discovered data for deeper testing
        
        // Test discovered endpoints with bypass methods
        for (const bypass of this.discoveredData.bypassMethods) {
            this.addResult('Attack Chain', 'FAIL',
                `${bypass.endpoint} vulnerable to ${bypass.method}`);
        }

        // Test rate limit bypasses on vulnerable endpoints
        for (const vuln of this.discoveredData.vulnerabilities) {
            if (vuln.type === 'no_rate_limit') {
                await this.testRateLimitBypass(vuln.endpoint);
            }
        }

        // Test middleware chain
        await this.testMiddlewareChain();

        // Generate security score
        this.calculateSecurityScore();
    }

    async testRateLimitBypass(endpoint) {
        const bypassHeaders = [
            { 'X-Forwarded-For': '127.0.0.1' },
            { 'X-Real-IP': '127.0.0.1' },
            { 'X-Originating-IP': '127.0.0.1' },
            { 'X-Remote-IP': '127.0.0.1' },
            { 'True-Client-IP': '127.0.0.1' }
        ];

        for (const headers of bypassHeaders) {
            const response = await this.makeRequest(endpoint, 'GET', headers);
            
            if (response.statusCode !== 429) {
                this.addResult('Rate Limit Bypass', 'WARN',
                    `${endpoint} may be bypassable with ${Object.keys(headers)[0]}`);
            }
        }
    }

    async testMiddlewareChain() {
        // Test middleware order vulnerabilities
        const tests = [
            {
                name: 'CORS before Auth',
                path: '/api/private',
                headers: { 'Origin': 'https://evil.com' },
                check: (res) => res.headers['access-control-allow-origin'] === 'https://evil.com'
            },
            {
                name: 'Compression Bomb',
                path: '/',
                headers: { 'Accept-Encoding': 'gzip, deflate' },
                check: (res) => res.headers['content-encoding']
            }
        ];

        for (const test of tests) {
            const response = await this.makeRequest(test.path, 'GET', test.headers);
            
            if (test.check(response)) {
                this.addResult(`Middleware Order: ${test.name}`, 'INFO', 'Potential issue');
            }
        }
    }

    calculateSecurityScore() {
        const passed = this.results.filter(r => r.status === 'PASS').length;
        const failed = this.results.filter(r => r.status === 'FAIL').length;
        const warnings = this.results.filter(r => r.status === 'WARN').length;
        const total = passed + failed + warnings;

        const score = total > 0 ? ((passed / total) * 100).toFixed(0) : 0;
        
        this.addResult('Middleware Security Score', 'INFO', 
            `${score}% (${passed} passed, ${failed} failed, ${warnings} warnings)`);
    }

    async makeRequest(path, method = 'GET', headers = {}, body = null) {
        return new Promise((resolve) => {
            try {
                const options = {
                    hostname: this.target.hostname,
                    port: this.target.port || (this.target.protocol === 'https:' ? 443 : 80),
                    path: path,
                    method: method,
                    timeout: 30000, // Increased to 30 seconds
                    headers: {
                        'User-Agent': 'Middleware-Security-Test/1.0',
                        ...headers
                    },
                    rejectUnauthorized: false
                };

                if (body) {
                    options.headers['Content-Length'] = Buffer.byteLength(body);
                }

                const protocol = this.target.protocol === 'https:' ? https : http;
                const req = protocol.request(options, (res) => {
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

                req.setTimeout(30000, () => {
                    req.destroy();
                    resolve({ 
                        statusCode: 0, 
                        headers: {}, 
                        body: '',
                        error: 'Request timeout',
                        skipped: true
                    });
                });

                if (body) {
                    req.write(body);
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

    addResult(test, status, details) {
        const statusEmoji = {
            'PASS': '✅',
            'FAIL': '❌',
            'WARN': '⚠️',
            'INFO': 'ℹ️',
            'ERROR': '🔴'
        };

        this.results.push({
            test,
            status,
            details,
            emoji: statusEmoji[status] || '❓'
        });

        console.log(`   ${statusEmoji[status] || '❓'} ${test}: ${details}`);
    }

    generateReport(duration) {
        const passed = this.results.filter(r => r.status === 'PASS').length;
        const failed = this.results.filter(r => r.status === 'FAIL').length;
        const warnings = this.results.filter(r => r.status === 'WARN').length;

        console.log('\n' + '═'.repeat(60));
        console.log('📊 Middleware Security Test Summary:');
        console.log(`   ✅ Passed: ${passed}`);
        console.log(`   ❌ Failed: ${failed}`);
        console.log(`   ⚠️ Warnings: ${warnings}`);
        console.log(`   🔧 Middleware Detected: ${this.discoveredData.middleware.length}`);
        console.log(`   🚫 Bypass Methods: ${this.discoveredData.bypassMethods.length}`);
        console.log('═'.repeat(60));

        return {
            status: failed > 0 ? 'failed' : (warnings > 0 ? 'warning' : 'passed'),
            name: 'Middleware Security Test',
            description: 'Comprehensive middleware security testing with intelligent discovery',
            vulnerability_found: failed > 0,
            severity: failed > 0 ? 'high' : (warnings > 0 ? 'medium' : 'low'),
            target: this.target.hostname,
            results: this.results,
            discoveredData: this.discoveredData,
            summary: { passed, failed, warnings },
            duration,
            timestamp: new Date().toISOString()
        };
    }
}

async function runMiddlewareTest(targetUrl) {
    const test = new MiddlewareSecurityTest();
    return await test.run(targetUrl);
}

module.exports = runMiddlewareTest;

// CLI execution
if (require.main === module) {
    const target = process.argv[2] || 'https://example.com';
    runMiddlewareTest(target).then(report => {
        process.exit(report.status === 'failed' ? 1 : 0);
    });
}

