#!/usr/bin/env node

/**
 * Token Theft Detection Test
 * Tests the application's ability to detect and prevent token theft attacks
 * 
 * Tests include:
 * 1. Token rotation after suspicious activity
 * 2. Concurrent token usage from different IPs
 * 3. Geographic anomaly detection
 * 4. Token refresh rate limiting
 * 5. Device fingerprint validation
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

class TokenTheftDetectionTester {
    constructor(targetUrl) {
        this.targetUrl = targetUrl;
        this.results = {
            timestamp: new Date().toISOString(),
            target: targetUrl,
            testType: 'Token Theft Detection Test',
            tests: [],
            summary: { total: 0, passed: 0, failed: 0, warnings: 0 },
            grade: '',
            score: 0
        };
    }

    async runAllTests() {
        console.log('\n╔══════════════════════════════════════════════════════════════════════════╗');
        console.log('║             🛡️ TOKEN THEFT DETECTION TEST SUITE 🛡️                       ║');
        console.log('╚══════════════════════════════════════════════════════════════════════════╝\n');
        console.log(`🎯 Target: ${this.targetUrl}\n`);

        await this.testTokenRotationAfterSuspiciousActivity();
        await this.testConcurrentTokenUsage();
        await this.testGeographicAnomalyDetection();
        await this.testTokenRefreshRateLimiting();
        await this.testDeviceFingerprintValidation();
        await this.testTokenRevocationOnPasswordChange();
        await this.testRefreshTokenRotation();
        await this.testTokenBlacklistingOnLogout();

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
                    'User-Agent': options.userAgent || 'TokenTheftTester/1.0',
                    'X-Forwarded-For': options.ip || '127.0.0.1',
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

            if (options.body) req.write(options.body);
            req.end();
        });
    }

    async testTokenRotationAfterSuspiciousActivity() {
        console.log('🔍 Test 1: Token Rotation After Suspicious Activity');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];
            
            let token = null;
            for (const cookie of cookies) {
                if (/token|auth|jwt/i.test(cookie)) {
                    token = cookie.split(';')[0];
                    break;
                }
            }

            if (!token) {
                this.addResult('Token Rotation', 'INFO', 
                    'No tokens found for rotation testing', 'low');
                return;
            }

            // Simulate suspicious activity - multiple rapid requests
            const responses = [];
            for (let i = 0; i < 20; i++) {
                try {
                    const r = await this.makeRequest(this.targetUrl, {
                        headers: { 'Cookie': token },
                        ip: `192.168.${i % 255}.${Math.floor(Math.random() * 255)}`
                    });
                    responses.push(r);
                } catch (e) {
                    // Rate limited - good
                    if (i > 5) {
                        this.addResult('Token Rotation', 'PASS',
                            'Suspicious activity triggers rate limiting/token rotation', 'low');
                        return;
                    }
                }
            }

            // Check if any response included a new token
            const newTokens = responses.filter(r => 
                (r.headers['set-cookie'] || []).some(c => /token|auth|jwt/i.test(c))
            );

            if (newTokens.length > 0) {
                this.addResult('Token Rotation', 'PASS',
                    'Token rotation detected after suspicious activity', 'low');
            } else {
                this.addResult('Token Rotation', 'WARNING',
                    'No token rotation observed after suspicious activity', 'medium',
                    'Consider implementing token rotation on anomaly detection');
            }
        } catch (error) {
            this.addResult('Token Rotation', 'ERROR', error.message, 'medium');
        }
    }

    async testConcurrentTokenUsage() {
        console.log('🔍 Test 2: Concurrent Token Usage Detection');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];
            
            let sessionCookie = null;
            for (const cookie of cookies) {
                if (/session|sess|sid|token/i.test(cookie)) {
                    sessionCookie = cookie.split(';')[0];
                    break;
                }
            }

            if (!sessionCookie) {
                this.addResult('Concurrent Token Usage', 'INFO',
                    'No session tokens for concurrent usage test', 'low');
                return;
            }

            // Simulate concurrent access from different IPs
            const ips = ['8.8.8.8', '1.1.1.1', '208.67.222.222', '9.9.9.9'];
            const concurrentResponses = await Promise.all(
                ips.map(ip => this.makeRequest(this.targetUrl, {
                    headers: { 'Cookie': sessionCookie },
                    ip: ip,
                    userAgent: `ConcurrentTest-${ip}`
                }).catch(() => null))
            );

            const validResponses = concurrentResponses.filter(r => 
                r && r.statusCode === 200
            );

            const blockedResponses = concurrentResponses.filter(r => 
                r && (r.statusCode === 401 || r.statusCode === 403 || r.statusCode === 429)
            );

            if (blockedResponses.length > validResponses.length * 0.5) {
                this.addResult('Concurrent Token Usage', 'PASS',
                    'Application detects and blocks concurrent token usage from different IPs', 'low');
            } else if (blockedResponses.length > 0) {
                this.addResult('Concurrent Token Usage', 'WARNING',
                    `Partial detection: ${blockedResponses.length}/${concurrentResponses.length} blocked`, 'medium');
            } else {
                this.addResult('Concurrent Token Usage', 'WARNING',
                    'No concurrent token usage detection observed', 'high',
                    'Consider tracking token usage patterns and flagging anomalies');
            }
        } catch (error) {
            this.addResult('Concurrent Token Usage', 'ERROR', error.message, 'medium');
        }
    }

    async testGeographicAnomalyDetection() {
        console.log('🔍 Test 3: Geographic Anomaly Detection');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];
            
            let token = null;
            for (const cookie of cookies) {
                if (/session|token|auth/i.test(cookie)) {
                    token = cookie.split(';')[0];
                    break;
                }
            }

            if (!token) {
                this.addResult('Geographic Anomaly', 'INFO',
                    'No tokens for geographic testing', 'low');
                return;
            }

            // Simulate requests from geographically distant locations (impossible travel)
            const locations = [
                { ip: '8.8.8.8', location: 'US' },      // California, US
                { ip: '91.189.88.181', location: 'UK' },  // London, UK
                { ip: '103.224.182.250', location: 'AU' }, // Australia
            ];

            const results = [];
            for (const loc of locations) {
                await new Promise(resolve => setTimeout(resolve, 100));
                const r = await this.makeRequest(this.targetUrl, {
                    headers: {
                        'Cookie': token,
                        'X-Forwarded-For': loc.ip,
                        'CF-IPCountry': loc.location
                    }
                }).catch(e => ({ statusCode: e.statusCode || 0, error: e.message }));
                results.push({ ...loc, statusCode: r.statusCode });
            }

            const blocked = results.filter(r => r.statusCode === 401 || r.statusCode === 403);
            
            if (blocked.length >= 2) {
                this.addResult('Geographic Anomaly', 'PASS',
                    'Application detects impossible travel patterns', 'low');
            } else if (blocked.length > 0) {
                this.addResult('Geographic Anomaly', 'WARNING',
                    'Partial geographic anomaly detection', 'medium');
            } else {
                this.addResult('Geographic Anomaly', 'INFO',
                    'No geographic anomaly detection observed (may rely on external service)', 'low');
            }
        } catch (error) {
            this.addResult('Geographic Anomaly', 'ERROR', error.message, 'medium');
        }
    }

    async testTokenRefreshRateLimiting() {
        console.log('🔍 Test 4: Token Refresh Rate Limiting');
        
        try {
            const refreshEndpoints = [
                '/api/auth/refresh',
                '/api/refresh',
                '/refresh-token',
                '/api/token/refresh'
            ];

            let refreshEndpoint = null;
            for (const endpoint of refreshEndpoints) {
                const url = new URL(endpoint, this.targetUrl).href;
                const r = await this.makeRequest(url, { method: 'POST' }).catch(() => null);
                if (r && r.statusCode !== 404) {
                    refreshEndpoint = endpoint;
                    break;
                }
            }

            if (!refreshEndpoint) {
                this.addResult('Token Refresh Rate Limit', 'INFO',
                    'Token refresh endpoint not found', 'low');
                return;
            }

            // Attempt rapid token refreshes
            const refreshUrl = new URL(refreshEndpoint, this.targetUrl).href;
            let rateLimited = false;
            
            for (let i = 0; i < 30; i++) {
                const r = await this.makeRequest(refreshUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                }).catch(e => ({ statusCode: 429 }));

                if (r.statusCode === 429) {
                    rateLimited = true;
                    break;
                }
            }

            if (rateLimited) {
                this.addResult('Token Refresh Rate Limit', 'PASS',
                    'Token refresh endpoint is rate limited', 'low');
            } else {
                this.addResult('Token Refresh Rate Limit', 'WARNING',
                    'No rate limiting on token refresh endpoint', 'high',
                    'Attackers could rapidly refresh stolen tokens');
            }
        } catch (error) {
            this.addResult('Token Refresh Rate Limit', 'ERROR', error.message, 'medium');
        }
    }

    async testDeviceFingerprintValidation() {
        console.log('🔍 Test 5: Device Fingerprint Validation');
        
        try {
            // Get token with specific device characteristics
            const response1 = await this.makeRequest(this.targetUrl, {
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
                headers: {
                    'Accept-Language': 'en-US,en;q=0.9',
                    'Accept-Encoding': 'gzip, deflate, br'
                }
            });

            const cookies = response1.headers['set-cookie'] || [];
            let token = null;
            for (const cookie of cookies) {
                if (/session|token|auth/i.test(cookie)) {
                    token = cookie.split(';')[0];
                    break;
                }
            }

            if (!token) {
                this.addResult('Device Fingerprint', 'INFO',
                    'No tokens for fingerprint testing', 'low');
                return;
            }

            // Try to use token with completely different device fingerprint
            const response2 = await this.makeRequest(this.targetUrl, {
                headers: {
                    'Cookie': token,
                    'User-Agent': 'curl/7.68.0',
                    'Accept-Language': 'zh-CN,zh;q=0.9',
                    'Accept': '*/*'
                }
            });

            const response3 = await this.makeRequest(this.targetUrl, {
                headers: {
                    'Cookie': token,
                    'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36',
                    'Accept-Language': 'ar-SA,ar;q=0.9'
                }
            });

            const rejected = response2.statusCode === 401 || response2.statusCode === 403 ||
                            response3.statusCode === 401 || response3.statusCode === 403;

            const newToken = (response2.headers['set-cookie'] || []).length > 0 ||
                            (response3.headers['set-cookie'] || []).length > 0;

            if (rejected) {
                this.addResult('Device Fingerprint', 'PASS',
                    'Token rejected when device fingerprint changes', 'low');
            } else if (newToken) {
                this.addResult('Device Fingerprint', 'PASS',
                    'New token issued on device fingerprint change', 'low');
            } else {
                this.addResult('Device Fingerprint', 'WARNING',
                    'No device fingerprint validation detected', 'medium',
                    'Consider binding tokens to device characteristics');
            }
        } catch (error) {
            this.addResult('Device Fingerprint', 'ERROR', error.message, 'medium');
        }
    }

    async testTokenRevocationOnPasswordChange() {
        console.log('🔍 Test 6: Token Revocation on Password Change');
        
        try {
            const passwordChangeEndpoints = [
                '/api/auth/change-password',
                '/api/user/password',
                '/change-password',
                '/api/account/password'
            ];

            let foundEndpoint = null;
            for (const endpoint of passwordChangeEndpoints) {
                const url = new URL(endpoint, this.targetUrl).href;
                const r = await this.makeRequest(url, { method: 'OPTIONS' }).catch(() => null);
                if (r && r.statusCode !== 404) {
                    foundEndpoint = endpoint;
                    break;
                }
            }

            if (foundEndpoint) {
                this.addResult('Token Revocation', 'INFO',
                    `Password change endpoint found at ${foundEndpoint}`, 'low',
                    'Verify all tokens are revoked when password changes');
            } else {
                this.addResult('Token Revocation', 'INFO',
                    'Password change endpoint not accessible for testing', 'low');
            }
        } catch (error) {
            this.addResult('Token Revocation', 'ERROR', error.message, 'medium');
        }
    }

    async testRefreshTokenRotation() {
        console.log('🔍 Test 7: Refresh Token Rotation');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];
            
            let refreshToken = null;
            for (const cookie of cookies) {
                if (/refresh/i.test(cookie)) {
                    refreshToken = cookie.split(';')[0];
                    break;
                }
            }

            if (!refreshToken) {
                // Check response body for refresh token
                try {
                    const body = JSON.parse(response.body);
                    if (body.refreshToken || body.refresh_token) {
                        refreshToken = body.refreshToken || body.refresh_token;
                    }
                } catch (e) {
                    // Not JSON
                }
            }

            if (!refreshToken) {
                this.addResult('Refresh Token Rotation', 'INFO',
                    'No refresh tokens found', 'low');
                return;
            }

            this.addResult('Refresh Token Rotation', 'INFO',
                'Refresh token mechanism detected - verify rotation is implemented', 'low',
                'Each use of refresh token should issue a new one');
        } catch (error) {
            this.addResult('Refresh Token Rotation', 'ERROR', error.message, 'medium');
        }
    }

    async testTokenBlacklistingOnLogout() {
        console.log('🔍 Test 8: Token Blacklisting on Logout');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];
            
            let token = null;
            for (const cookie of cookies) {
                if (/session|token|auth/i.test(cookie)) {
                    token = cookie.split(';')[0];
                    break;
                }
            }

            if (!token) {
                this.addResult('Token Blacklisting', 'INFO',
                    'No tokens for blacklist testing', 'low');
                return;
            }

            // Attempt logout
            const logoutUrls = ['/api/auth/logout', '/logout', '/api/logout'];
            let logoutSuccessful = false;
            
            for (const endpoint of logoutUrls) {
                const url = new URL(endpoint, this.targetUrl).href;
                const r = await this.makeRequest(url, {
                    method: 'POST',
                    headers: { 'Cookie': token }
                }).catch(() => null);
                
                if (r && r.statusCode !== 404) {
                    logoutSuccessful = true;
                    break;
                }
            }

            if (!logoutSuccessful) {
                this.addResult('Token Blacklisting', 'INFO',
                    'Logout endpoint not found', 'low');
                return;
            }

            // Try to use old token
            await new Promise(resolve => setTimeout(resolve, 500));
            const postLogout = await this.makeRequest(this.targetUrl, {
                headers: { 'Cookie': token }
            });

            if (postLogout.statusCode === 401 || postLogout.statusCode === 403) {
                this.addResult('Token Blacklisting', 'PASS',
                    'Token properly blacklisted after logout', 'low');
            } else {
                this.addResult('Token Blacklisting', 'WARNING',
                    'Token may still be valid after logout', 'high',
                    'Implement token blacklisting or short-lived tokens');
            }
        } catch (error) {
            this.addResult('Token Blacklisting', 'ERROR', error.message, 'medium');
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
            case 'PASS':
                this.results.summary.passed++;
                break;
            case 'FAIL':
            case 'CRITICAL':
                this.results.summary.failed++;
                break;
            case 'WARNING':
                this.results.summary.warnings++;
                break;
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
        const { passed, failed, warnings, total } = this.results.summary;
        const score = Math.round(((passed + (warnings * 0.5)) / total) * 100);
        this.results.score = Math.max(0, Math.min(100, score));
        
        if (this.results.score >= 90) this.results.grade = 'A';
        else if (this.results.score >= 80) this.results.grade = 'B';
        else if (this.results.score >= 70) this.results.grade = 'C';
        else if (this.results.score >= 60) this.results.grade = 'D';
        else this.results.grade = 'F';

        console.log('\n' + '═'.repeat(75));
        console.log('                    TOKEN THEFT DETECTION TEST SUMMARY                   ');
        console.log('═'.repeat(75) + '\n');
        console.log(`   📊 Score: ${this.results.score}/100 | 🏆 Grade: ${this.results.grade}`);
        console.log(`   ✅ Passed: ${passed} | ❌ Failed: ${failed} | ⚠️ Warnings: ${warnings}\n`);
    }

    generateReports() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const reportsDir = path.join(__dirname, '../../reports/comprehensive-scan');
        
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }

        const jsonPath = path.join(reportsDir, `token-theft-detection-${timestamp}.json`);
        fs.writeFileSync(jsonPath, JSON.stringify(this.results, null, 2));
        console.log(`   📄 Report: ${jsonPath}\n`);
    }
}

if (require.main === module) {
    const targetUrl = process.argv[2];
    if (!targetUrl) {
        console.error('Usage: node token-theft-detection-test.js <target-url>');
        process.exit(1);
    }
    new TokenTheftDetectionTester(targetUrl).runAllTests().catch(console.error);
}

module.exports = TokenTheftDetectionTester;

