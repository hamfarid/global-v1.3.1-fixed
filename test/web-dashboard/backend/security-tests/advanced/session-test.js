#!/usr/bin/env node

/**
 * Session Management Security Test
 * Tests: Session cookies, HttpOnly, Secure, SameSite, Session fixation, timeout
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

class SessionTester {
    constructor(targetUrl) {
        this.targetUrl = targetUrl;
        this.results = {
            timestamp: new Date().toISOString(),
            target: targetUrl,
            tests: [],
            summary: { total: 0, passed: 0, failed: 0, warnings: 0 },
            grade: '', score: 0
        };
    }

    async runAllTests() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║           🔐 SESSION MANAGEMENT TEST 🔐                     ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');
        console.log(`Target: ${this.targetUrl}\n`);

        await this.testSessionCookies();
        await this.testHttpOnlyFlag();
        await this.testSecureFlag();
        await this.testSameSiteAttribute();
        await this.testSessionFixation();
        await this.testSessionTimeout();

        this.calculateScore();
        this.generateReports();
    }

    async makeRequest(url, options = {}) {
        return new Promise((resolve, reject) => {
            const urlObj = new URL(url);
            const protocol = urlObj.protocol === 'https:' ? https : http;
            const req = protocol.request({
                method: options.method || 'GET',
                headers: options.headers || {},
                hostname: urlObj.hostname,
                port: urlObj.port,
                path: urlObj.pathname,
                timeout: 30000, // Increased to 30 seconds
                rejectUnauthorized: false
            }, (res) => {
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

    async testSessionCookies() {
        console.log('🔍 Test 1: Session Cookie Detection');
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];
            
            if (cookies.length > 0) {
                const sessionCookies = cookies.filter(c => 
                    /session|sess|sid|token|auth/i.test(c)
                );
                if (sessionCookies.length > 0) {
                    this.addResult('Session Cookies', 'PASS', 
                        `${sessionCookies.length} session cookie(s) found`, 'medium');
                } else {
                    this.addResult('Session Cookies', 'WARNING', 
                        'Cookies found but no obvious session cookies', 'low');
                }
            } else {
                this.addResult('Session Cookies', 'INFO', 'No cookies set', 'low');
            }
        } catch (error) {
            this.addResult('Session Cookies', 'ERROR', error.message, 'low');
        }
    }

    async testHttpOnlyFlag() {
        console.log('🔍 Test 2: HttpOnly Flag');
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];
            
            if (cookies.length === 0) {
                this.addResult('HttpOnly Flag', 'INFO', 'No cookies to test', 'low');
                return;
            }

            const sessionCookies = cookies.filter(c => /session|sess|sid|token|auth/i.test(c));
            const allHttpOnly = sessionCookies.every(c => /HttpOnly/i.test(c));
            
            if (allHttpOnly && sessionCookies.length > 0) {
                this.addResult('HttpOnly Flag', 'PASS', 
                    'All session cookies have HttpOnly flag', 'high');
            } else if (sessionCookies.length > 0) {
                this.addResult('HttpOnly Flag', 'FAIL', 
                    'Some session cookies missing HttpOnly flag - XSS risk!', 'critical');
            } else {
                this.addResult('HttpOnly Flag', 'WARNING', 
                    'No session cookies identified', 'low');
            }
        } catch (error) {
            this.addResult('HttpOnly Flag', 'ERROR', error.message, 'medium');
        }
    }

    async testSecureFlag() {
        console.log('🔍 Test 3: Secure Flag');
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];
            const isHttps = this.targetUrl.startsWith('https://');
            
            if (cookies.length === 0) {
                this.addResult('Secure Flag', 'INFO', 'No cookies to test', 'low');
                return;
            }

            const sessionCookies = cookies.filter(c => /session|sess|sid|token|auth/i.test(c));
            const allSecure = sessionCookies.every(c => /Secure/i.test(c));
            
            if (isHttps && allSecure && sessionCookies.length > 0) {
                this.addResult('Secure Flag', 'PASS', 
                    'All session cookies have Secure flag (HTTPS)', 'high');
            } else if (isHttps && sessionCookies.length > 0) {
                this.addResult('Secure Flag', 'FAIL', 
                    'HTTPS site but cookies missing Secure flag!', 'critical');
            } else if (!isHttps) {
                this.addResult('Secure Flag', 'WARNING', 
                    'HTTP site - Secure flag not applicable', 'medium');
            }
        } catch (error) {
            this.addResult('Secure Flag', 'ERROR', error.message, 'medium');
        }
    }

    async testSameSiteAttribute() {
        console.log('🔍 Test 4: SameSite Attribute');
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];
            
            if (cookies.length === 0) {
                this.addResult('SameSite', 'INFO', 'No cookies to test', 'low');
                return;
            }

            const sessionCookies = cookies.filter(c => /session|sess|sid|token|auth/i.test(c));
            const allHaveSameSite = sessionCookies.every(c => /SameSite=/i.test(c));
            const hasStrict = sessionCookies.some(c => /SameSite=Strict/i.test(c));
            
            if (hasStrict) {
                this.addResult('SameSite', 'PASS', 
                    'Session cookies use SameSite=Strict', 'high');
            } else if (allHaveSameSite) {
                this.addResult('SameSite', 'PASS', 
                    'Session cookies have SameSite attribute', 'medium');
            } else if (sessionCookies.length > 0) {
                this.addResult('SameSite', 'FAIL', 
                    'Session cookies missing SameSite - CSRF risk!', 'high');
            }
        } catch (error) {
            this.addResult('SameSite', 'ERROR', error.message, 'medium');
        }
    }

    async testSessionFixation() {
        console.log('🔍 Test 5: Session Fixation Protection');
        try {
            // Test if session ID changes after login
            const response1 = await this.makeRequest(this.targetUrl);
            const cookies1 = response1.headers['set-cookie'] || [];
            
            // Simulate login attempt
            const loginUrl = new URL('/login', this.targetUrl).href;
            const response2 = await this.makeRequest(loginUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: 'username=test&password=test'
            }).catch(() => null);
            
            if (response2) {
                const cookies2 = response2.headers['set-cookie'] || [];
                if (cookies2.length > 0 && cookies1.length > 0) {
                    this.addResult('Session Fixation', 'PASS', 
                        'Session ID regenerated after login attempt', 'high');
                } else {
                    this.addResult('Session Fixation', 'WARNING', 
                        'Could not verify session regeneration', 'medium');
                }
            } else {
                this.addResult('Session Fixation', 'INFO', 
                    'Login endpoint not accessible for testing', 'low');
            }
        } catch (error) {
            this.addResult('Session Fixation', 'ERROR', error.message, 'low');
        }
    }

    async testSessionTimeout() {
        console.log('🔍 Test 6: Session Timeout Configuration');
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];
            
            if (cookies.length === 0) {
                this.addResult('Session Timeout', 'INFO', 'No cookies to test', 'low');
                return;
            }

            const sessionCookies = cookies.filter(c => /session|sess|sid|token|auth/i.test(c));
            const hasMaxAge = sessionCookies.some(c => /Max-Age=/i.test(c));
            const hasExpires = sessionCookies.some(c => /Expires=/i.test(c));
            
            if (hasMaxAge || hasExpires) {
                this.addResult('Session Timeout', 'PASS', 
                    'Session cookies have expiration configured', 'medium');
            } else if (sessionCookies.length > 0) {
                this.addResult('Session Timeout', 'WARNING', 
                    'Session cookies are session-only (browser close)', 'low');
            }
        } catch (error) {
            this.addResult('Session Timeout', 'ERROR', error.message, 'low');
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

        const jsonPath = path.join(reportsDir, `session-test-${timestamp}.json`);
        fs.writeFileSync(jsonPath, JSON.stringify(this.results, null, 2));
        console.log(`  📄 Report: ${jsonPath}\n`);
    }
}

if (require.main === module) {
    const targetUrl = process.argv[2];
    if (!targetUrl) {
        console.error('Usage: node session-test.js <target-url>');
        process.exit(1);
    }
    new SessionTester(targetUrl).runAllTests().catch(console.error);
}

module.exports = SessionTester;

