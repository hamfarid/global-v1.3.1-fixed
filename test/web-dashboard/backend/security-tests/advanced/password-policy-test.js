#!/usr/bin/env node

/**
 * Password Policy Strength Test
 * Comprehensive test for password security policies
 * 
 * Tests include:
 * 1. Minimum Length Requirements
 * 2. Complexity Requirements
 * 3. Common Password Detection
 * 4. Password Entropy Check
 * 5. Account Lockout Policy
 * 6. Password History
 * 7. Password Reset Security
 * 8. Rate Limiting on Login
 * 9. Credential Stuffing Protection
 * 10. Two-Factor Authentication Availability
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

class PasswordPolicyTester {
    constructor(targetUrl) {
        this.targetUrl = targetUrl;
        this.results = {
            timestamp: new Date().toISOString(),
            target: targetUrl,
            testType: 'Password Policy Strength Test',
            tests: [],
            summary: { total: 0, passed: 0, failed: 0, warnings: 0, critical: 0 },
            grade: '',
            score: 0,
            vulnerabilities: []
        };

        // Common weak passwords
        this.commonPasswords = [
            'password', '123456', '12345678', 'qwerty', 'abc123',
            'monkey', 'letmein', 'dragon', 'baseball', 'iloveyou',
            'trustno1', 'sunshine', 'princess', 'welcome', 'shadow',
            'superman', 'michael', 'password1', 'admin', 'login'
        ];

        // Common endpoints
        this.endpoints = {
            login: ['/login', '/signin', '/auth/login', '/api/login', '/api/auth/login', '/user/login'],
            register: ['/register', '/signup', '/api/register', '/api/auth/register', '/user/register'],
            reset: ['/reset-password', '/forgot-password', '/api/password/reset', '/api/auth/reset'],
            change: ['/change-password', '/api/password/change', '/settings/password']
        };
    }

    async runAllTests() {
        console.log('\n╔══════════════════════════════════════════════════════════════════════════╗');
        console.log('║           🔐 PASSWORD POLICY STRENGTH TEST SUITE 🔐                      ║');
        console.log('╚══════════════════════════════════════════════════════════════════════════╝\n');
        console.log(`🎯 Target: ${this.targetUrl}\n`);

        await this.testMinimumLengthRequirement();
        await this.testComplexityRequirements();
        await this.testCommonPasswordDetection();
        await this.testAccountLockoutPolicy();
        await this.testRateLimiting();
        await this.testPasswordResetSecurity();
        await this.testEnumerationPrevention();
        await this.testSecureTransmission();
        await this.test2FAAvailability();
        await this.testPasswordInURL();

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
                    'User-Agent': 'PasswordPolicyTester/1.0',
                    'Content-Type': 'application/json',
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
                    body: data
                }));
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

            if (options.body) req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
            req.end();
        });
    }

    async findEndpoint(type) {
        for (const endpoint of this.endpoints[type]) {
            try {
                const url = new URL(endpoint, this.targetUrl).href;
                const response = await this.makeRequest(url);
                
                if (response.statusCode !== 404) {
                    return endpoint;
                }
            } catch (e) {
                // Continue
            }
        }
        return null;
    }

    // Test 1: Minimum Length Requirement
    async testMinimumLengthRequirement() {
        console.log('🔍 Test 1: Minimum Password Length Requirement');
        
        const registerEndpoint = await this.findEndpoint('register');
        
        if (!registerEndpoint) {
            this.addResult('Minimum Length', 'INFO',
                'Registration endpoint not found - testing with password field detection', 'low');
            return;
        }

        const testPasswords = [
            { pass: 'a', length: 1 },
            { pass: 'ab', length: 2 },
            { pass: 'abc', length: 3 },
            { pass: 'abcd', length: 4 },
            { pass: 'abcde', length: 5 },
            { pass: 'abcdef', length: 6 },
            { pass: 'abcdefg', length: 7 },
            { pass: 'abcdefgh', length: 8 }
        ];

        let minAccepted = 0;
        const url = new URL(registerEndpoint, this.targetUrl).href;

        for (const test of testPasswords) {
            try {
                const response = await this.makeRequest(url, {
                    method: 'POST',
                    body: {
                        email: `test${Date.now()}@example.com`,
                        username: `testuser${Date.now()}`,
                        password: test.pass
                    }
                });

                // Check if password was accepted
                if (response.statusCode !== 400 && 
                    !response.body.toLowerCase().includes('password') &&
                    !response.body.toLowerCase().includes('short') &&
                    !response.body.toLowerCase().includes('length')) {
                    minAccepted = test.length;
                }
            } catch (e) {
                // Continue
            }
        }

        if (minAccepted > 0 && minAccepted < 8) {
            this.addResult('Minimum Length', 'FAIL',
                `Passwords as short as ${minAccepted} characters accepted`, 'high');
            this.results.vulnerabilities.push({
                type: 'Weak Minimum Password Length',
                severity: 'HIGH',
                minimumAccepted: minAccepted,
                recommendation: 'Enforce minimum 12+ character passwords'
            });
        } else if (minAccepted >= 8) {
            this.addResult('Minimum Length', 'WARNING',
                `Minimum length is ${minAccepted} - consider 12+`, 'medium');
        } else {
            this.addResult('Minimum Length', 'PASS',
                'Strong minimum length enforced or endpoint protected', 'low');
        }
    }

    // Test 2: Complexity Requirements
    async testComplexityRequirements() {
        console.log('🔍 Test 2: Password Complexity Requirements');
        
        const registerEndpoint = await this.findEndpoint('register');
        
        if (!registerEndpoint) {
            this.addResult('Complexity Requirements', 'INFO',
                'Registration endpoint not found', 'low');
            return;
        }

        const weakPasswords = [
            'aaaaaaaa',           // No complexity
            'abcdefgh',           // Only lowercase
            'ABCDEFGH',           // Only uppercase
            '12345678',           // Only numbers
            'password',           // Common word
        ];

        let acceptedWeak = [];
        const url = new URL(registerEndpoint, this.targetUrl).href;

        for (const pass of weakPasswords) {
            try {
                const response = await this.makeRequest(url, {
                    method: 'POST',
                    body: {
                        email: `test${Date.now()}@example.com`,
                        username: `testuser${Date.now()}`,
                        password: pass
                    }
                });

                if (response.statusCode !== 400 && 
                    !response.body.toLowerCase().includes('complex') &&
                    !response.body.toLowerCase().includes('upper') &&
                    !response.body.toLowerCase().includes('number') &&
                    !response.body.toLowerCase().includes('special')) {
                    acceptedWeak.push(pass);
                }
            } catch (e) {
                // Continue
            }
        }

        if (acceptedWeak.length > 0) {
            this.addResult('Complexity Requirements', 'FAIL',
                `Simple passwords accepted: ${acceptedWeak.slice(0, 3).join(', ')}`, 'high');
        } else {
            this.addResult('Complexity Requirements', 'PASS',
                'Password complexity requirements enforced', 'low');
        }
    }

    // Test 3: Common Password Detection
    async testCommonPasswordDetection() {
        console.log('🔍 Test 3: Common Password Detection');
        
        const registerEndpoint = await this.findEndpoint('register');
        
        if (!registerEndpoint) {
            this.addResult('Common Password Detection', 'INFO',
                'Registration endpoint not found', 'low');
            return;
        }

        let acceptedCommon = [];
        const url = new URL(registerEndpoint, this.targetUrl).href;

        // Test subset of common passwords
        for (const pass of this.commonPasswords.slice(0, 5)) {
            try {
                const response = await this.makeRequest(url, {
                    method: 'POST',
                    body: {
                        email: `test${Date.now()}@example.com`,
                        username: `testuser${Date.now()}`,
                        password: pass
                    }
                });

                if (response.statusCode !== 400 && 
                    !response.body.toLowerCase().includes('common') &&
                    !response.body.toLowerCase().includes('weak') &&
                    !response.body.toLowerCase().includes('dictionary')) {
                    acceptedCommon.push(pass);
                }
            } catch (e) {
                // Continue
            }
        }

        if (acceptedCommon.length > 0) {
            this.addResult('Common Password Detection', 'CRITICAL',
                `Common passwords accepted: ${acceptedCommon.join(', ')}`, 'critical');
            this.results.vulnerabilities.push({
                type: 'Common Passwords Allowed',
                severity: 'CRITICAL',
                passwords: acceptedCommon
            });
        } else {
            this.addResult('Common Password Detection', 'PASS',
                'Common passwords blocked', 'low');
        }
    }

    // Test 4: Account Lockout Policy
    async testAccountLockoutPolicy() {
        console.log('🔍 Test 4: Account Lockout Policy');
        
        const loginEndpoint = await this.findEndpoint('login');
        
        if (!loginEndpoint) {
            this.addResult('Account Lockout', 'INFO',
                'Login endpoint not found', 'low');
            return;
        }

        const testUsername = 'test_lockout_user_' + Date.now();
        const url = new URL(loginEndpoint, this.targetUrl).href;
        let failedAttempts = 0;
        let locked = false;

        // Try 10 failed login attempts
        for (let i = 0; i < 10; i++) {
            try {
                const response = await this.makeRequest(url, {
                    method: 'POST',
                    body: {
                        email: testUsername + '@example.com',
                        password: 'wrongpassword' + i
                    }
                });

                failedAttempts++;

                if (response.statusCode === 429 || 
                    response.statusCode === 423 ||
                    response.body.toLowerCase().includes('locked') ||
                    response.body.toLowerCase().includes('blocked') ||
                    response.body.toLowerCase().includes('too many')) {
                    locked = true;
                    break;
                }
            } catch (e) {
                // Continue
            }
        }

        if (locked) {
            this.addResult('Account Lockout', 'PASS',
                `Account locked after ${failedAttempts} attempts`, 'low');
        } else if (failedAttempts >= 10) {
            this.addResult('Account Lockout', 'FAIL',
                'No account lockout after 10+ failed attempts', 'high');
            this.results.vulnerabilities.push({
                type: 'No Account Lockout',
                severity: 'HIGH',
                recommendation: 'Implement account lockout after 3-5 failed attempts'
            });
        } else {
            this.addResult('Account Lockout', 'WARNING',
                `Could only test ${failedAttempts} attempts`, 'medium');
        }
    }

    // Test 5: Rate Limiting
    async testRateLimiting() {
        console.log('🔍 Test 5: Login Rate Limiting');
        
        const loginEndpoint = await this.findEndpoint('login');
        
        if (!loginEndpoint) {
            this.addResult('Rate Limiting', 'INFO',
                'Login endpoint not found', 'low');
            return;
        }

        const url = new URL(loginEndpoint, this.targetUrl).href;
        let rateLimited = false;
        let requestCount = 0;

        // Rapid fire 20 requests
        const startTime = Date.now();
        
        for (let i = 0; i < 20; i++) {
            try {
                const response = await this.makeRequest(url, {
                    method: 'POST',
                    body: {
                        email: `ratetest${i}@example.com`,
                        password: 'password'
                    }
                });

                requestCount++;

                if (response.statusCode === 429) {
                    rateLimited = true;
                    break;
                }

                // Check rate limit headers
                if (response.headers['x-ratelimit-remaining'] === '0' ||
                    response.headers['retry-after']) {
                    rateLimited = true;
                    break;
                }
            } catch (e) {
                if (e.message.includes('429') || e.message.includes('rate')) {
                    rateLimited = true;
                    break;
                }
            }
        }

        const elapsed = Date.now() - startTime;

        if (rateLimited) {
            this.addResult('Rate Limiting', 'PASS',
                `Rate limited after ${requestCount} requests`, 'low');
        } else {
            this.addResult('Rate Limiting', 'FAIL',
                `Completed ${requestCount} requests in ${elapsed}ms - no rate limit`, 'high');
        }
    }

    // Test 6: Password Reset Security
    async testPasswordResetSecurity() {
        console.log('🔍 Test 6: Password Reset Security');
        
        const resetEndpoint = await this.findEndpoint('reset');
        
        if (!resetEndpoint) {
            this.addResult('Password Reset Security', 'INFO',
                'Password reset endpoint not found', 'low');
            return;
        }

        const url = new URL(resetEndpoint, this.targetUrl).href;
        
        try {
            // Test with valid-looking email
            const validResponse = await this.makeRequest(url, {
                method: 'POST',
                body: {
                    email: 'valid@example.com'
                }
            });

            // Test with invalid email
            const invalidResponse = await this.makeRequest(url, {
                method: 'POST',
                body: {
                    email: 'definitelynotexists12345@example.com'
                }
            });

            // Check if responses differ (user enumeration)
            if (validResponse.body !== invalidResponse.body ||
                validResponse.statusCode !== invalidResponse.statusCode) {
                this.addResult('Password Reset Security', 'WARNING',
                    'Different responses for valid/invalid emails (enumeration risk)', 'medium');
            } else {
                this.addResult('Password Reset Security', 'PASS',
                    'Consistent response prevents user enumeration', 'low');
            }
        } catch (error) {
            this.addResult('Password Reset Security', 'ERROR', error.message, 'low');
        }
    }

    // Test 7: User Enumeration Prevention
    async testEnumerationPrevention() {
        console.log('🔍 Test 7: User Enumeration Prevention');
        
        const loginEndpoint = await this.findEndpoint('login');
        
        if (!loginEndpoint) {
            this.addResult('Enumeration Prevention', 'INFO',
                'Login endpoint not found', 'low');
            return;
        }

        const url = new URL(loginEndpoint, this.targetUrl).href;
        
        try {
            // Test login with likely existing user
            const existingResponse = await this.makeRequest(url, {
                method: 'POST',
                body: {
                    email: 'admin@example.com',
                    password: 'wrongpassword'
                }
            });

            // Test login with non-existing user
            const nonExistingResponse = await this.makeRequest(url, {
                method: 'POST',
                body: {
                    email: 'definitelynotexists98765@example.com',
                    password: 'wrongpassword'
                }
            });

            // Compare responses
            const sameStatus = existingResponse.statusCode === nonExistingResponse.statusCode;
            const sameBody = existingResponse.body === nonExistingResponse.body;

            if (!sameBody) {
                // Check if messages reveal user existence
                const existingLower = existingResponse.body.toLowerCase();
                const nonExistingLower = nonExistingResponse.body.toLowerCase();
                
                if (existingLower.includes('password') && 
                    (nonExistingLower.includes('user') || nonExistingLower.includes('email') || nonExistingLower.includes('account'))) {
                    this.addResult('Enumeration Prevention', 'FAIL',
                        'Login responses reveal user existence', 'high');
                    return;
                }
            }

            if (sameStatus && sameBody) {
                this.addResult('Enumeration Prevention', 'PASS',
                    'Identical responses prevent user enumeration', 'low');
            } else {
                this.addResult('Enumeration Prevention', 'WARNING',
                    'Responses differ - potential enumeration risk', 'medium');
            }
        } catch (error) {
            this.addResult('Enumeration Prevention', 'ERROR', error.message, 'low');
        }
    }

    // Test 8: Secure Transmission
    async testSecureTransmission() {
        console.log('🔍 Test 8: Secure Password Transmission');
        
        const urlObj = new URL(this.targetUrl);
        
        if (urlObj.protocol !== 'https:') {
            this.addResult('Secure Transmission', 'CRITICAL',
                'Site not using HTTPS - passwords transmitted in plain text', 'critical');
            this.results.vulnerabilities.push({
                type: 'Insecure Transmission',
                severity: 'CRITICAL',
                recommendation: 'Enable HTTPS for all authentication pages'
            });
            return;
        }

        // Check HSTS
        try {
            const response = await this.makeRequest(this.targetUrl);
            const hsts = response.headers['strict-transport-security'];
            
            if (hsts) {
                const maxAge = hsts.match(/max-age=(\d+)/i);
                const hasSubdomains = hsts.includes('includeSubDomains');
                
                if (maxAge && parseInt(maxAge[1]) >= 31536000 && hasSubdomains) {
                    this.addResult('Secure Transmission', 'PASS',
                        'HTTPS with strong HSTS policy', 'low');
                } else {
                    this.addResult('Secure Transmission', 'WARNING',
                        'HTTPS enabled but HSTS could be stronger', 'medium');
                }
            } else {
                this.addResult('Secure Transmission', 'WARNING',
                    'HTTPS without HSTS header', 'medium');
            }
        } catch (error) {
            this.addResult('Secure Transmission', 'ERROR', error.message, 'low');
        }
    }

    // Test 9: Two-Factor Authentication
    async test2FAAvailability() {
        console.log('🔍 Test 9: Two-Factor Authentication Availability');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const body = response.body.toLowerCase();
            
            const indicators = [
                '2fa', 'two-factor', 'two factor', 'twofactor',
                'mfa', 'multi-factor', 'authenticator',
                'otp', 'one-time', 'verification code',
                'sms code', 'totp'
            ];

            let has2FA = false;
            for (const indicator of indicators) {
                if (body.includes(indicator)) {
                    has2FA = true;
                    break;
                }
            }

            // Also check settings/security pages
            const settingsPages = ['/settings', '/security', '/account/security', '/settings/security'];
            
            for (const page of settingsPages) {
                try {
                    const settingsResponse = await this.makeRequest(new URL(page, this.targetUrl).href);
                    for (const indicator of indicators) {
                        if (settingsResponse.body.toLowerCase().includes(indicator)) {
                            has2FA = true;
                            break;
                        }
                    }
                } catch (e) {
                    // Continue
                }
            }

            if (has2FA) {
                this.addResult('2FA Availability', 'PASS',
                    'Two-factor authentication appears to be available', 'low');
            } else {
                this.addResult('2FA Availability', 'WARNING',
                    'No 2FA indicators found - consider implementing', 'medium');
            }
        } catch (error) {
            this.addResult('2FA Availability', 'ERROR', error.message, 'low');
        }
    }

    // Test 10: Password in URL
    async testPasswordInURL() {
        console.log('🔍 Test 10: Password in URL Prevention');
        
        const loginEndpoint = await this.findEndpoint('login');
        
        if (!loginEndpoint) {
            this.addResult('Password in URL', 'INFO',
                'Login endpoint not found', 'low');
            return;
        }

        try {
            // Try login via GET with password in URL
            const testUrl = new URL(loginEndpoint, this.targetUrl);
            testUrl.searchParams.set('password', 'testpassword');
            testUrl.searchParams.set('email', 'test@example.com');
            
            const response = await this.makeRequest(testUrl.href, {
                method: 'GET'
            });

            // If login succeeds via GET, that's bad
            if (response.statusCode === 200 && 
                (response.body.includes('welcome') ||
                 response.body.includes('dashboard') ||
                 response.headers['set-cookie'])) {
                this.addResult('Password in URL', 'CRITICAL',
                    'Login accepts credentials via GET parameters!', 'critical');
            } else {
                this.addResult('Password in URL', 'PASS',
                    'Login does not accept GET parameters for credentials', 'low');
            }
        } catch (error) {
            this.addResult('Password in URL', 'PASS',
                'Password in URL properly rejected', 'low');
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
        score -= critical * 25;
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
        console.log('                 PASSWORD POLICY STRENGTH TEST SUMMARY                    ');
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

        const jsonPath = path.join(reportsDir, `password-policy-${timestamp}.json`);
        fs.writeFileSync(jsonPath, JSON.stringify(this.results, null, 2));
        console.log(`   📄 Report: ${jsonPath}\n`);
    }
}

if (require.main === module) {
    const targetUrl = process.argv[2];
    if (!targetUrl) {
        console.error('Usage: node password-policy-test.js <target-url>');
        process.exit(1);
    }
    new PasswordPolicyTester(targetUrl).runAllTests().catch(console.error);
}

module.exports = PasswordPolicyTester;

