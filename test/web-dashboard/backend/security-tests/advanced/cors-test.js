#!/usr/bin/env node

/**
 * CORS (Cross-Origin Resource Sharing) Configuration Test
 * 
 * Tests CORS security configuration
 * 
 * Tests:
 * 1. CORS Headers Presence
 * 2. Wildcard Origin Check
 * 3. Credentials Handling
 * 4. Allowed Methods
 * 5. Allowed Headers
 * 6. Preflight Request Handling
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

class CORSTester {
    constructor(targetUrl) {
        this.targetUrl = targetUrl;
        this.results = {
            timestamp: new Date().toISOString(),
            target: targetUrl,
            tests: [],
            summary: { total: 0, passed: 0, failed: 0, warnings: 0 },
            grade: '',
            score: 0
        };
    }

    async runAllTests() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║              🌐 CORS CONFIGURATION TEST 🌐                  ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');
        console.log(`Target: ${this.targetUrl}\n`);

        await this.testCORSHeaders();
        await this.testWildcardOrigin();
        await this.testCredentialsHandling();
        await this.testAllowedMethods();
        await this.testAllowedHeaders();
        await this.testPreflightRequest();

        this.calculateScore();
        this.generateReports();
    }

    async makeRequest(url, options = {}) {
        return new Promise((resolve, reject) => {
            const urlObj = new URL(url);
            const protocol = urlObj.protocol === 'https:' ? https : http;

            const requestOptions = {
                method: options.method || 'GET',
                headers: options.headers || {},
                hostname: urlObj.hostname,
                port: urlObj.port,
                path: urlObj.pathname + urlObj.search,
                timeout: 30000, // Increased to 30 seconds
                rejectUnauthorized: false
            };

            const req = protocol.request(requestOptions, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => resolve({ statusCode: res.statusCode, headers: res.headers, body: data }));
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
            if (options.body) req.write(options.body);
            req.end();
        });
    }

    async testCORSHeaders() {
        console.log('🔍 Test 1: CORS Headers Presence');
        try {
            const response = await this.makeRequest(this.targetUrl, {
                headers: { 'Origin': 'https://example.com' }
            });

            const acao = response.headers['access-control-allow-origin'];
            if (acao) {
                this.addResult('CORS Headers', 'PASS', `CORS enabled: ${acao}`, 'medium');
            } else {
                this.addResult('CORS Headers', 'INFO', 'No CORS headers (may be intentional)', 'low');
            }
        } catch (error) {
            this.addResult('CORS Headers', 'ERROR', error.message, 'low');
        }
    }

    async testWildcardOrigin() {
        console.log('🔍 Test 2: Wildcard Origin Check');
        try {
            const response = await this.makeRequest(this.targetUrl, {
                headers: { 'Origin': 'https://evil.com' }
            });

            const acao = response.headers['access-control-allow-origin'];
            if (acao === '*') {
                this.addResult('Wildcard Origin', 'FAIL', 'Wildcard (*) origin - security risk!', 'critical');
            } else if (acao) {
                this.addResult('Wildcard Origin', 'PASS', 'Specific origin configured', 'high');
            } else {
                this.addResult('Wildcard Origin', 'INFO', 'No CORS configured', 'low');
            }
        } catch (error) {
            this.addResult('Wildcard Origin', 'ERROR', error.message, 'low');
        }
    }

    async testCredentialsHandling() {
        console.log('🔍 Test 3: Credentials Handling');
        try {
            const response = await this.makeRequest(this.targetUrl, {
                headers: { 'Origin': 'https://example.com' }
            });

            const acac = response.headers['access-control-allow-credentials'];
            const acao = response.headers['access-control-allow-origin'];

            if (acac === 'true' && acao === '*') {
                this.addResult('Credentials', 'FAIL', 'Credentials + wildcard origin - INVALID!', 'critical');
            } else if (acac === 'true') {
                this.addResult('Credentials', 'WARNING', 'Credentials allowed - ensure origin is restricted', 'medium');
            } else {
                this.addResult('Credentials', 'PASS', 'Credentials properly restricted', 'medium');
            }
        } catch (error) {
            this.addResult('Credentials', 'ERROR', error.message, 'low');
        }
    }

    async testAllowedMethods() {
        console.log('🔍 Test 4: Allowed Methods');
        try {
            const response = await this.makeRequest(this.targetUrl, {
                method: 'OPTIONS',
                headers: { 'Origin': 'https://example.com', 'Access-Control-Request-Method': 'DELETE' }
            });

            const methods = response.headers['access-control-allow-methods'];
            if (methods) {
                const hasDangerous = /DELETE|PUT|PATCH/i.test(methods);
                if (hasDangerous) {
                    this.addResult('Allowed Methods', 'WARNING', `Dangerous methods allowed: ${methods}`, 'medium');
                } else {
                    this.addResult('Allowed Methods', 'PASS', `Safe methods: ${methods}`, 'medium');
                }
            } else {
                this.addResult('Allowed Methods', 'INFO', 'No methods specified', 'low');
            }
        } catch (error) {
            this.addResult('Allowed Methods', 'ERROR', error.message, 'low');
        }
    }

    async testAllowedHeaders() {
        console.log('🔍 Test 5: Allowed Headers');
        try {
            const response = await this.makeRequest(this.targetUrl, {
                method: 'OPTIONS',
                headers: { 'Origin': 'https://example.com' }
            });

            const headers = response.headers['access-control-allow-headers'];
            if (headers) {
                this.addResult('Allowed Headers', 'PASS', `Headers: ${headers}`, 'low');
            } else {
                this.addResult('Allowed Headers', 'INFO', 'No custom headers allowed', 'low');
            }
        } catch (error) {
            this.addResult('Allowed Headers', 'ERROR', error.message, 'low');
        }
    }

    async testPreflightRequest() {
        console.log('🔍 Test 6: Preflight Request');
        try {
            const response = await this.makeRequest(this.targetUrl, {
                method: 'OPTIONS',
                headers: { 
                    'Origin': 'https://example.com',
                    'Access-Control-Request-Method': 'POST'
                }
            });

            if (response.statusCode === 200 || response.statusCode === 204) {
                this.addResult('Preflight', 'PASS', 'Preflight handled correctly', 'medium');
            } else {
                this.addResult('Preflight', 'WARNING', `Unexpected status: ${response.statusCode}`, 'low');
            }
        } catch (error) {
            this.addResult('Preflight', 'ERROR', error.message, 'low');
        }
    }

    addResult(testName, status, message, severity) {
        this.results.tests.push({ test: testName, status, message, severity, timestamp: new Date().toISOString() });
        this.results.summary.total++;
        if (status === 'PASS') this.results.summary.passed++;
        else if (status === 'FAIL') this.results.summary.failed++;
        else if (status === 'WARNING') this.results.summary.warnings++;
        
        const icon = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : status === 'WARNING' ? '⚠️' : 'ℹ️';
        console.log(`  ${icon} ${testName}: ${message}`);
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
        console.log('║                    TEST SUMMARY                              ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');
        console.log(`  Score: ${this.results.score}/100 | Grade: ${this.results.grade}\n`);
    }

    generateReports() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const reportsDir = path.join(__dirname, '../../reports/comprehensive-scan');
        if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir, { recursive: true });

        const jsonPath = path.join(reportsDir, `cors-test-${timestamp}.json`);
        fs.writeFileSync(jsonPath, JSON.stringify(this.results, null, 2));
        console.log(`  📄 Report: ${jsonPath}\n`);
    }
}

if (require.main === module) {
    const targetUrl = process.argv[2];
    if (!targetUrl) {
        console.error('Usage: node cors-test.js <target-url>');
        process.exit(1);
    }
    new CORSTester(targetUrl).runAllTests().catch(console.error);
}

module.exports = CORSTester;

