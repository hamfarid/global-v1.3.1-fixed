#!/usr/bin/env node

/**
 * Session Hijacking Security Test
 * Comprehensive test suite for detecting session hijacking vulnerabilities
 * 
 * Tests include:
 * 1. Session Token Predictability
 * 2. Session Fixation Vulnerability
 * 3. Cross-Site Session Theft (XSS-based)
 * 4. Session Replay Attack
 * 5. Session Sidejacking (HTTP traffic sniffing)
 * 6. Cookie Security Configuration
 * 7. Token Binding & Fingerprinting
 * 8. Concurrent Session Management
 * 9. Session Timeout Enforcement
 * 10. Session Regeneration on Privilege Change
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class SessionHijackingTester {
    constructor(targetUrl) {
        this.targetUrl = targetUrl;
        this.results = {
            timestamp: new Date().toISOString(),
            target: targetUrl,
            testType: 'Session Hijacking Security Test',
            tests: [],
            summary: { total: 0, passed: 0, failed: 0, warnings: 0, critical: 0 },
            grade: '',
            score: 0,
            vulnerabilities: [],
            recommendations: []
        };
        this.collectedSessions = [];
    }

    async runAllTests() {
        console.log('\n╔══════════════════════════════════════════════════════════════════════════╗');
        console.log('║           🔐 SESSION HIJACKING SECURITY TEST SUITE 🔐                    ║');
        console.log('║        Comprehensive Session Security Vulnerability Analysis            ║');
        console.log('╚══════════════════════════════════════════════════════════════════════════╝\n');
        console.log(`🎯 Target: ${this.targetUrl}\n`);
        console.log('━'.repeat(75) + '\n');

        // Run all tests
        await this.testSessionTokenPredictability();
        await this.testSessionFixation();
        await this.testCrossSiteSessionTheft();
        await this.testSessionReplayAttack();
        await this.testSessionSidejacking();
        await this.testCookieSecurityConfiguration();
        await this.testTokenBindingFingerprinting();
        await this.testConcurrentSessionManagement();
        await this.testSessionTimeoutEnforcement();
        await this.testSessionRegenerationOnPrivilegeChange();
        await this.testSessionInvalidationOnLogout();
        await this.testJWTSecurityIfUsed();

        // Generate final report
        this.calculateScore();
        this.generateRecommendations();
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
                    'User-Agent': 'SessionHijackingTester/1.0',
                    ...options.headers
                },
                hostname: urlObj.hostname,
                port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
                path: urlObj.pathname + urlObj.search,
                timeout: 15000,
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

    // Test 1: Session Token Predictability
    async testSessionTokenPredictability() {
        console.log('🔍 Test 1: Session Token Predictability Analysis');
        console.log('   Checking if session tokens are cryptographically secure...\n');
        
        try {
            const tokens = [];
            const responses = [];
            
            // Collect multiple session tokens
            for (let i = 0; i < 10; i++) {
                try {
                    const response = await this.makeRequest(this.targetUrl);
                    responses.push(response);
                    
                    const cookies = response.headers['set-cookie'] || [];
                    for (const cookie of cookies) {
                        const match = cookie.match(/^([^=]+)=([^;]+)/);
                        if (match && /session|sess|sid|token|auth|jwt/i.test(match[1])) {
                            tokens.push({
                                name: match[1],
                                value: match[2],
                                timestamp: Date.now()
                            });
                        }
                    }
                } catch (e) {
                    // Continue collection
                }
            }

            if (tokens.length < 2) {
                this.addResult('Session Token Predictability', 'INFO', 
                    'Insufficient session tokens collected for analysis', 'low',
                    'Unable to collect enough session tokens to analyze predictability');
                return;
            }

            // Analyze token properties
            const analysis = this.analyzeTokenPredictability(tokens);
            
            if (analysis.isPredictable) {
                this.addResult('Session Token Predictability', 'CRITICAL',
                    `Session tokens appear predictable! Pattern detected: ${analysis.pattern}`, 'critical',
                    'Predictable session tokens allow attackers to guess valid sessions');
                this.results.vulnerabilities.push({
                    type: 'Predictable Session Tokens',
                    severity: 'CRITICAL',
                    description: analysis.pattern,
                    impact: 'Attackers can predict and hijack user sessions'
                });
            } else if (analysis.lowEntropy) {
                this.addResult('Session Token Predictability', 'WARNING',
                    `Session tokens have low entropy (${analysis.entropy} bits). Recommended: 128+ bits`, 'high',
                    'Low entropy tokens are more vulnerable to brute force attacks');
            } else {
                this.addResult('Session Token Predictability', 'PASS',
                    `Session tokens appear cryptographically secure (entropy: ${analysis.entropy} bits)`, 'low',
                    'Tokens show good randomness');
            }
        } catch (error) {
            this.addResult('Session Token Predictability', 'ERROR', error.message, 'medium');
        }
    }

    analyzeTokenPredictability(tokens) {
        const values = tokens.map(t => t.value);
        
        // Check for sequential patterns
        const numericValues = values.map(v => parseInt(v, 16) || parseInt(v, 10));
        let isSequential = true;
        for (let i = 1; i < numericValues.length; i++) {
            if (isNaN(numericValues[i]) || Math.abs(numericValues[i] - numericValues[i-1]) > 1000) {
                isSequential = false;
                break;
            }
        }

        // Check for timestamp-based tokens
        const timestampPatterns = values.filter(v => {
            const num = parseInt(v);
            const now = Date.now();
            return num > now - 86400000 && num < now + 86400000;
        });

        // Calculate entropy
        const avgLength = values.reduce((sum, v) => sum + v.length, 0) / values.length;
        const charset = new Set(values.join('')).size;
        const entropy = Math.round(avgLength * Math.log2(charset));

        return {
            isPredictable: isSequential || timestampPatterns.length > values.length * 0.5,
            pattern: isSequential ? 'Sequential numbering' : timestampPatterns.length > 0 ? 'Timestamp-based' : 'None detected',
            entropy: entropy,
            lowEntropy: entropy < 64
        };
    }

    // Test 2: Session Fixation Vulnerability
    async testSessionFixation() {
        console.log('🔍 Test 2: Session Fixation Vulnerability');
        console.log('   Testing if the application accepts pre-set session IDs...\n');
        
        try {
            // Get initial session
            const response1 = await this.makeRequest(this.targetUrl);
            const cookies1 = response1.headers['set-cookie'] || [];
            
            let sessionCookie = null;
            for (const cookie of cookies1) {
                if (/session|sess|sid|token|auth/i.test(cookie)) {
                    sessionCookie = cookie.split(';')[0];
                    break;
                }
            }

            if (!sessionCookie) {
                this.addResult('Session Fixation', 'INFO', 
                    'No session cookies detected on initial request', 'low');
                return;
            }

            // Try to fixate a crafted session
            const craftedSession = sessionCookie.split('=')[0] + '=ATTACKER_CRAFTED_SESSION_12345';
            
            const response2 = await this.makeRequest(this.targetUrl, {
                headers: {
                    'Cookie': craftedSession
                }
            });

            const cookies2 = response2.headers['set-cookie'] || [];
            
            // Check if server accepted or regenerated the session
            let sessionAccepted = true;
            for (const cookie of cookies2) {
                if (/session|sess|sid|token|auth/i.test(cookie) && !cookie.includes('ATTACKER_CRAFTED')) {
                    sessionAccepted = false;
                    break;
                }
            }

            // Also try login endpoint
            const loginUrl = new URL('/login', this.targetUrl).href;
            const loginResponse = await this.makeRequest(loginUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Cookie': craftedSession
                },
                body: 'username=test&password=test'
            }).catch(() => null);

            if (loginResponse) {
                const loginCookies = loginResponse.headers['set-cookie'] || [];
                const regenerated = loginCookies.some(c => /session|sess|sid|token|auth/i.test(c));
                
                if (!regenerated && response2.statusCode !== 401) {
                    this.addResult('Session Fixation', 'CRITICAL',
                        'Application accepts attacker-provided session IDs without regeneration!', 'critical',
                        'Session fixation allows attackers to hijack sessions by pre-setting session IDs');
                    this.results.vulnerabilities.push({
                        type: 'Session Fixation',
                        severity: 'CRITICAL',
                        description: 'Server accepts external session IDs',
                        impact: 'Attacker can pre-set session ID and hijack user after login'
                    });
                    return;
                }
            }

            if (sessionAccepted && cookies2.length === 0) {
                this.addResult('Session Fixation', 'WARNING',
                    'Server did not explicitly reject or regenerate the crafted session', 'high');
            } else {
                this.addResult('Session Fixation', 'PASS',
                    'Application properly regenerates session IDs', 'low');
            }
        } catch (error) {
            this.addResult('Session Fixation', 'ERROR', error.message, 'medium');
        }
    }

    // Test 3: Cross-Site Session Theft (XSS vectors)
    async testCrossSiteSessionTheft() {
        console.log('🔍 Test 3: Cross-Site Session Theft Protection');
        console.log('   Testing HttpOnly flag and XSS-based session theft vectors...\n');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];
            
            if (cookies.length === 0) {
                this.addResult('XSS Session Theft', 'INFO', 
                    'No cookies set to analyze', 'low');
                return;
            }

            const vulnerableCookies = [];
            const sessionCookies = [];

            for (const cookie of cookies) {
                if (/session|sess|sid|token|auth|jwt/i.test(cookie)) {
                    sessionCookies.push(cookie);
                    if (!/HttpOnly/i.test(cookie)) {
                        vulnerableCookies.push(cookie.split('=')[0]);
                    }
                }
            }

            if (vulnerableCookies.length > 0) {
                this.addResult('XSS Session Theft', 'CRITICAL',
                    `Session cookies missing HttpOnly flag: ${vulnerableCookies.join(', ')}`, 'critical',
                    'Cookies without HttpOnly can be stolen via XSS attacks');
                this.results.vulnerabilities.push({
                    type: 'XSS Session Theft',
                    severity: 'CRITICAL',
                    description: `Vulnerable cookies: ${vulnerableCookies.join(', ')}`,
                    impact: 'JavaScript can read session cookies, enabling XSS-based session hijacking'
                });
            } else if (sessionCookies.length > 0) {
                this.addResult('XSS Session Theft', 'PASS',
                    'All session cookies have HttpOnly flag', 'low');
            } else {
                this.addResult('XSS Session Theft', 'INFO',
                    'No session-related cookies identified', 'low');
            }

            // Test for reflected XSS in common parameters
            const xssPayloads = [
                '<script>alert(1)</script>',
                '"><script>alert(1)</script>',
                "'-alert(1)-'"
            ];

            for (const payload of xssPayloads) {
                const xssUrl = `${this.targetUrl}?q=${encodeURIComponent(payload)}`;
                try {
                    const xssResponse = await this.makeRequest(xssUrl);
                    if (xssResponse.body.includes(payload)) {
                        this.addResult('XSS Session Theft', 'CRITICAL',
                            `Reflected XSS detected with payload in response`, 'critical');
                        break;
                    }
                } catch (e) {
                    // Continue
                }
            }
        } catch (error) {
            this.addResult('XSS Session Theft', 'ERROR', error.message, 'medium');
        }
    }

    // Test 4: Session Replay Attack
    async testSessionReplayAttack() {
        console.log('🔍 Test 4: Session Replay Attack Protection');
        console.log('   Testing if old session tokens can be reused...\n');
        
        try {
            // Get a session
            const response1 = await this.makeRequest(this.targetUrl);
            const cookies1 = response1.headers['set-cookie'] || [];
            
            let sessionCookie = null;
            for (const cookie of cookies1) {
                if (/session|sess|sid|token|auth/i.test(cookie)) {
                    sessionCookie = cookie.split(';')[0];
                    break;
                }
            }

            if (!sessionCookie) {
                this.addResult('Session Replay', 'INFO', 
                    'No session cookies for replay testing', 'low');
                return;
            }

            // Wait a moment
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Try to replay the same session
            const response2 = await this.makeRequest(this.targetUrl, {
                headers: {
                    'Cookie': sessionCookie
                }
            });

            // Check for anti-replay mechanisms
            const hasNonce = response1.body.includes('nonce=') || response1.body.includes('csrf');
            const hasTimestamp = response1.headers['x-request-timestamp'] || 
                                 response1.headers['date'];

            if (!hasNonce && response2.statusCode === 200) {
                this.addResult('Session Replay', 'WARNING',
                    'No anti-replay mechanisms detected (nonce, timestamp, etc.)', 'high',
                    'Captured requests may be replayed without detection');
            } else {
                this.addResult('Session Replay', 'PASS',
                    'Anti-replay mechanisms appear to be in place', 'low');
            }
        } catch (error) {
            this.addResult('Session Replay', 'ERROR', error.message, 'medium');
        }
    }

    // Test 5: Session Sidejacking (HTTPS enforcement)
    async testSessionSidejacking() {
        console.log('🔍 Test 5: Session Sidejacking Protection');
        console.log('   Testing transport layer security for session cookies...\n');
        
        try {
            const isHttps = this.targetUrl.startsWith('https://');
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];

            const issues = [];
            
            for (const cookie of cookies) {
                if (/session|sess|sid|token|auth|jwt/i.test(cookie)) {
                    const cookieName = cookie.split('=')[0];
                    
                    if (!isHttps) {
                        issues.push(`${cookieName}: Site uses HTTP (vulnerable to sniffing)`);
                    }
                    
                    if (isHttps && !/Secure/i.test(cookie)) {
                        issues.push(`${cookieName}: Missing Secure flag`);
                    }
                }
            }

            // Check for HSTS header
            const hasHSTS = response.headers['strict-transport-security'];
            
            if (!isHttps) {
                this.addResult('Session Sidejacking', 'CRITICAL',
                    'Site uses HTTP - all session data transmitted in cleartext!', 'critical',
                    'Session cookies can be intercepted on unsecured networks (coffee shops, etc.)');
                this.results.vulnerabilities.push({
                    type: 'Session Sidejacking',
                    severity: 'CRITICAL',
                    description: 'HTTP transmission of session data',
                    impact: 'Attackers on same network can intercept session cookies'
                });
            } else if (issues.length > 0) {
                this.addResult('Session Sidejacking', 'FAIL',
                    `Security issues: ${issues.join('; ')}`, 'high');
            } else if (!hasHSTS) {
                this.addResult('Session Sidejacking', 'WARNING',
                    'HTTPS used but HSTS header missing (SSL stripping possible)', 'medium');
            } else {
                this.addResult('Session Sidejacking', 'PASS',
                    'Proper HTTPS with Secure cookies and HSTS', 'low');
            }
        } catch (error) {
            this.addResult('Session Sidejacking', 'ERROR', error.message, 'medium');
        }
    }

    // Test 6: Cookie Security Configuration
    async testCookieSecurityConfiguration() {
        console.log('🔍 Test 6: Cookie Security Configuration Audit');
        console.log('   Comprehensive analysis of cookie security attributes...\n');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];

            if (cookies.length === 0) {
                this.addResult('Cookie Security Config', 'INFO', 
                    'No cookies set by the application', 'low');
                return;
            }

            const auditResults = [];
            let criticalIssues = 0;
            let highIssues = 0;

            for (const cookie of cookies) {
                const cookieName = cookie.split('=')[0];
                const isSessionCookie = /session|sess|sid|token|auth|jwt/i.test(cookieName);
                
                const audit = {
                    name: cookieName,
                    isSession: isSessionCookie,
                    httpOnly: /HttpOnly/i.test(cookie),
                    secure: /Secure/i.test(cookie),
                    sameSite: /SameSite=/i.test(cookie),
                    sameSiteValue: cookie.match(/SameSite=(\w+)/i)?.[1] || 'None',
                    path: cookie.match(/Path=([^;]+)/i)?.[1] || '/',
                    maxAge: cookie.match(/Max-Age=(\d+)/i)?.[1],
                    expires: /Expires=/i.test(cookie),
                    domain: cookie.match(/Domain=([^;]+)/i)?.[1]
                };

                if (isSessionCookie) {
                    if (!audit.httpOnly) {
                        auditResults.push(`❌ ${cookieName}: Missing HttpOnly`);
                        criticalIssues++;
                    }
                    if (!audit.secure) {
                        auditResults.push(`❌ ${cookieName}: Missing Secure`);
                        highIssues++;
                    }
                    if (!audit.sameSite || audit.sameSiteValue.toLowerCase() === 'none') {
                        auditResults.push(`⚠️ ${cookieName}: SameSite not set or is None`);
                        highIssues++;
                    }
                    if (audit.domain && audit.domain.startsWith('.')) {
                        auditResults.push(`⚠️ ${cookieName}: Overly permissive domain scope`);
                        highIssues++;
                    }
                }
            }

            if (criticalIssues > 0) {
                this.addResult('Cookie Security Config', 'CRITICAL',
                    `Critical cookie security issues found: ${auditResults.filter(r => r.startsWith('❌')).join('; ')}`, 'critical');
            } else if (highIssues > 0) {
                this.addResult('Cookie Security Config', 'WARNING',
                    `Cookie security warnings: ${auditResults.filter(r => r.startsWith('⚠️')).join('; ')}`, 'high');
            } else {
                this.addResult('Cookie Security Config', 'PASS',
                    'Cookie security configuration looks good', 'low');
            }
        } catch (error) {
            this.addResult('Cookie Security Config', 'ERROR', error.message, 'medium');
        }
    }

    // Test 7: Token Binding & Fingerprinting
    async testTokenBindingFingerprinting() {
        console.log('🔍 Test 7: Token Binding & Device Fingerprinting');
        console.log('   Testing if sessions are bound to client characteristics...\n');
        
        try {
            // Get session with one user agent
            const response1 = await this.makeRequest(this.targetUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0'
                }
            });
            
            const cookies1 = response1.headers['set-cookie'] || [];
            let sessionCookie = null;
            for (const cookie of cookies1) {
                if (/session|sess|sid|token|auth/i.test(cookie)) {
                    sessionCookie = cookie.split(';')[0];
                    break;
                }
            }

            if (!sessionCookie) {
                this.addResult('Token Binding', 'INFO', 
                    'No session cookies for binding test', 'low');
                return;
            }

            // Try to use same session with different user agent
            const response2 = await this.makeRequest(this.targetUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Safari/605.1.15',
                    'Cookie': sessionCookie
                }
            });

            // Try from different Accept-Language
            const response3 = await this.makeRequest(this.targetUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Linux; Android 14) Chrome/120.0.0.0',
                    'Accept-Language': 'zh-CN,zh;q=0.9',
                    'Cookie': sessionCookie
                }
            });

            const sessionRejected = response2.statusCode === 401 || 
                                    response2.statusCode === 403 ||
                                    response3.statusCode === 401 ||
                                    response3.statusCode === 403;

            const newCookiesSet = (response2.headers['set-cookie'] || []).length > 0 ||
                                  (response3.headers['set-cookie'] || []).length > 0;

            if (!sessionRejected && !newCookiesSet) {
                this.addResult('Token Binding', 'WARNING',
                    'Session token accepted from different device fingerprints', 'medium',
                    'Sessions are not bound to client characteristics (User-Agent, etc.)');
            } else if (sessionRejected) {
                this.addResult('Token Binding', 'PASS',
                    'Session tokens appear bound to client characteristics', 'low');
            } else {
                this.addResult('Token Binding', 'INFO',
                    'Session behavior changed but not rejected on fingerprint mismatch', 'low');
            }
        } catch (error) {
            this.addResult('Token Binding', 'ERROR', error.message, 'medium');
        }
    }

    // Test 8: Concurrent Session Management
    async testConcurrentSessionManagement() {
        console.log('🔍 Test 8: Concurrent Session Management');
        console.log('   Testing how multiple simultaneous sessions are handled...\n');
        
        try {
            // Create multiple sessions
            const sessions = [];
            for (let i = 0; i < 3; i++) {
                const response = await this.makeRequest(this.targetUrl);
                const cookies = response.headers['set-cookie'] || [];
                for (const cookie of cookies) {
                    if (/session|sess|sid|token|auth/i.test(cookie)) {
                        sessions.push(cookie.split(';')[0]);
                        break;
                    }
                }
            }

            if (sessions.length < 2) {
                this.addResult('Concurrent Sessions', 'INFO',
                    'Unable to collect multiple sessions for analysis', 'low');
                return;
            }

            // Check if all sessions are valid simultaneously
            const validSessions = [];
            for (const session of sessions) {
                const response = await this.makeRequest(this.targetUrl, {
                    headers: { 'Cookie': session }
                });
                if (response.statusCode === 200) {
                    validSessions.push(session);
                }
            }

            // All sessions should be unique
            const uniqueSessions = new Set(sessions);
            
            if (uniqueSessions.size < sessions.length) {
                this.addResult('Concurrent Sessions', 'WARNING',
                    'Session IDs not unique across requests', 'medium');
            } else if (validSessions.length === sessions.length) {
                this.addResult('Concurrent Sessions', 'INFO',
                    `Multiple concurrent sessions allowed (${validSessions.length} active)`, 'low',
                    'Consider implementing session limits per user');
            } else {
                this.addResult('Concurrent Sessions', 'PASS',
                    'Session management handles concurrent sessions appropriately', 'low');
            }
        } catch (error) {
            this.addResult('Concurrent Sessions', 'ERROR', error.message, 'medium');
        }
    }

    // Test 9: Session Timeout Enforcement
    async testSessionTimeoutEnforcement() {
        console.log('🔍 Test 9: Session Timeout Enforcement');
        console.log('   Analyzing session expiration configuration...\n');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];

            const timeoutAnalysis = [];
            
            for (const cookie of cookies) {
                if (/session|sess|sid|token|auth|jwt/i.test(cookie)) {
                    const cookieName = cookie.split('=')[0];
                    const maxAgeMatch = cookie.match(/Max-Age=(\d+)/i);
                    const expiresMatch = cookie.match(/Expires=([^;]+)/i);
                    
                    if (maxAgeMatch) {
                        const maxAge = parseInt(maxAgeMatch[1]);
                        const hours = maxAge / 3600;
                        
                        if (hours > 24) {
                            timeoutAnalysis.push(`${cookieName}: Max-Age ${hours.toFixed(1)} hours (>24h - too long)`);
                        } else if (hours > 8) {
                            timeoutAnalysis.push(`${cookieName}: Max-Age ${hours.toFixed(1)} hours (consider shorter timeout)`);
                        } else {
                            timeoutAnalysis.push(`${cookieName}: Max-Age ${hours.toFixed(1)} hours ✓`);
                        }
                    } else if (expiresMatch) {
                        const expiry = new Date(expiresMatch[1]);
                        const hoursUntilExpiry = (expiry - new Date()) / (1000 * 60 * 60);
                        
                        if (hoursUntilExpiry > 168) { // > 1 week
                            timeoutAnalysis.push(`${cookieName}: Expires in ${Math.round(hoursUntilExpiry/24)} days (too long!)`);
                        }
                    } else {
                        timeoutAnalysis.push(`${cookieName}: Session cookie (expires on browser close)`);
                    }
                }
            }

            const longTimeouts = timeoutAnalysis.filter(a => a.includes('too long') || a.includes('>24h'));
            
            if (longTimeouts.length > 0) {
                this.addResult('Session Timeout', 'WARNING',
                    `Long session timeouts detected: ${longTimeouts.join('; ')}`, 'medium',
                    'Long session lifetimes increase the window for session hijacking');
            } else if (timeoutAnalysis.length > 0) {
                this.addResult('Session Timeout', 'PASS',
                    `Session timeouts configured: ${timeoutAnalysis.join('; ')}`, 'low');
            } else {
                this.addResult('Session Timeout', 'INFO',
                    'No explicit session timeout configuration found', 'low');
            }
        } catch (error) {
            this.addResult('Session Timeout', 'ERROR', error.message, 'medium');
        }
    }

    // Test 10: Session Regeneration on Privilege Change
    async testSessionRegenerationOnPrivilegeChange() {
        console.log('🔍 Test 10: Session Regeneration on Privilege Change');
        console.log('   Testing if sessions are regenerated after authentication...\n');
        
        try {
            // Get pre-auth session
            const response1 = await this.makeRequest(this.targetUrl);
            const preAuthCookies = response1.headers['set-cookie'] || [];
            
            let preAuthSession = null;
            for (const cookie of preAuthCookies) {
                if (/session|sess|sid/i.test(cookie)) {
                    preAuthSession = cookie.match(/^([^=]+)=([^;]+)/)?.[2];
                    break;
                }
            }

            // Try to authenticate
            const loginUrl = new URL('/api/auth/login', this.targetUrl).href;
            const loginResponse = await this.makeRequest(loginUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookie': preAuthCookies.map(c => c.split(';')[0]).join('; ')
                },
                body: JSON.stringify({ username: 'test', password: 'test' })
            }).catch(() => null);

            if (!loginResponse) {
                // Try alternate login endpoint
                const altLoginUrl = new URL('/login', this.targetUrl).href;
                const altResponse = await this.makeRequest(altLoginUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'Cookie': preAuthCookies.map(c => c.split(';')[0]).join('; ')
                    },
                    body: 'username=test&password=test'
                }).catch(() => null);
                
                if (!altResponse) {
                    this.addResult('Session Regeneration', 'INFO',
                        'Login endpoints not accessible for testing', 'low');
                    return;
                }
            }

            const postAuthCookies = (loginResponse?.headers['set-cookie'] || []);
            let postAuthSession = null;
            for (const cookie of postAuthCookies) {
                if (/session|sess|sid/i.test(cookie)) {
                    postAuthSession = cookie.match(/^([^=]+)=([^;]+)/)?.[2];
                    break;
                }
            }

            if (preAuthSession && postAuthSession && preAuthSession === postAuthSession) {
                this.addResult('Session Regeneration', 'CRITICAL',
                    'Session ID NOT regenerated after authentication!', 'critical',
                    'Enables session fixation attacks');
                this.results.vulnerabilities.push({
                    type: 'Missing Session Regeneration',
                    severity: 'CRITICAL',
                    description: 'Session ID unchanged after authentication',
                    impact: 'Session fixation attacks possible'
                });
            } else if (postAuthSession) {
                this.addResult('Session Regeneration', 'PASS',
                    'Session ID properly regenerated after authentication', 'low');
            } else {
                this.addResult('Session Regeneration', 'INFO',
                    'Could not verify session regeneration (auth may have failed)', 'low');
            }
        } catch (error) {
            this.addResult('Session Regeneration', 'ERROR', error.message, 'medium');
        }
    }

    // Test 11: Session Invalidation on Logout
    async testSessionInvalidationOnLogout() {
        console.log('🔍 Test 11: Session Invalidation on Logout');
        console.log('   Testing if sessions are properly invalidated after logout...\n');
        
        try {
            // Get a session
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];
            
            let sessionCookie = null;
            for (const cookie of cookies) {
                if (/session|sess|sid|token|auth/i.test(cookie)) {
                    sessionCookie = cookie.split(';')[0];
                    break;
                }
            }

            if (!sessionCookie) {
                this.addResult('Session Invalidation', 'INFO',
                    'No session cookies for logout test', 'low');
                return;
            }

            // Attempt logout
            const logoutUrls = [
                new URL('/api/auth/logout', this.targetUrl).href,
                new URL('/logout', this.targetUrl).href,
                new URL('/api/logout', this.targetUrl).href
            ];

            let logoutResponse = null;
            for (const url of logoutUrls) {
                try {
                    logoutResponse = await this.makeRequest(url, {
                        method: 'POST',
                        headers: { 'Cookie': sessionCookie }
                    });
                    if (logoutResponse.statusCode !== 404) break;
                } catch (e) {
                    continue;
                }
            }

            if (!logoutResponse || logoutResponse.statusCode === 404) {
                this.addResult('Session Invalidation', 'INFO',
                    'Logout endpoint not found', 'low');
                return;
            }

            // Try to use old session
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const postLogoutResponse = await this.makeRequest(this.targetUrl, {
                headers: { 'Cookie': sessionCookie }
            });

            // Check for cookie invalidation
            const logoutCookies = logoutResponse.headers['set-cookie'] || [];
            const cookieCleared = logoutCookies.some(c => 
                /session|sess|sid|token|auth/i.test(c) && 
                (c.includes('Max-Age=0') || c.includes('expires=Thu, 01 Jan 1970'))
            );

            if (cookieCleared) {
                this.addResult('Session Invalidation', 'PASS',
                    'Session cookies properly cleared on logout', 'low');
            } else if (postLogoutResponse.statusCode === 401 || postLogoutResponse.statusCode === 403) {
                this.addResult('Session Invalidation', 'PASS',
                    'Session invalidated server-side on logout', 'low');
            } else {
                this.addResult('Session Invalidation', 'WARNING',
                    'Session may not be properly invalidated on logout', 'high',
                    'Old session tokens should be rejected after logout');
            }
        } catch (error) {
            this.addResult('Session Invalidation', 'ERROR', error.message, 'medium');
        }
    }

    // Test 12: JWT Security (if used)
    async testJWTSecurityIfUsed() {
        console.log('🔍 Test 12: JWT Security Analysis');
        console.log('   Checking for JWT-specific vulnerabilities if JWTs are used...\n');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cookies = response.headers['set-cookie'] || [];
            const authHeader = response.headers['authorization'] || '';
            
            // Look for JWTs
            let jwt = null;
            
            for (const cookie of cookies) {
                const match = cookie.match(/token=([^;]+)/i);
                if (match && match[1].split('.').length === 3) {
                    jwt = match[1];
                    break;
                }
            }

            if (!jwt && authHeader.startsWith('Bearer ')) {
                const token = authHeader.substring(7);
                if (token.split('.').length === 3) {
                    jwt = token;
                }
            }

            // Also check response body
            const jwtPattern = /eyJ[a-zA-Z0-9_-]+\.eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+/;
            const bodyMatch = response.body.match(jwtPattern);
            if (bodyMatch) {
                jwt = bodyMatch[0];
            }

            if (!jwt) {
                this.addResult('JWT Security', 'INFO',
                    'No JWTs detected in response', 'low');
                return;
            }

            // Decode JWT header
            try {
                const [headerB64, payloadB64] = jwt.split('.');
                const header = JSON.parse(Buffer.from(headerB64, 'base64url').toString());
                const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString());

                const issues = [];

                // Check algorithm
                if (header.alg === 'none' || header.alg === 'HS256') {
                    issues.push(`Weak/vulnerable algorithm: ${header.alg}`);
                }

                // Check expiration
                if (!payload.exp) {
                    issues.push('No expiration claim (exp)');
                } else {
                    const expHours = (payload.exp - Math.floor(Date.now()/1000)) / 3600;
                    if (expHours > 24) {
                        issues.push(`Long expiration: ${Math.round(expHours)} hours`);
                    }
                }

                // Check for sensitive data
                const sensitiveKeys = ['password', 'ssn', 'credit', 'card', 'secret'];
                for (const key of Object.keys(payload)) {
                    if (sensitiveKeys.some(s => key.toLowerCase().includes(s))) {
                        issues.push(`Potentially sensitive data in payload: ${key}`);
                    }
                }

                if (issues.length > 0) {
                    this.addResult('JWT Security', 'WARNING',
                        `JWT security issues: ${issues.join('; ')}`, 'high');
                } else {
                    this.addResult('JWT Security', 'PASS',
                        'JWT configuration appears secure', 'low');
                }
            } catch (e) {
                this.addResult('JWT Security', 'ERROR',
                    'Failed to decode JWT for analysis', 'medium');
            }
        } catch (error) {
            this.addResult('JWT Security', 'ERROR', error.message, 'medium');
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
                if (status === 'CRITICAL') {
                    this.results.summary.critical++;
                }
                break;
            case 'WARNING':
                this.results.summary.warnings++;
                break;
        }

        const icons = {
            'PASS': '✅',
            'FAIL': '❌',
            'CRITICAL': '🚨',
            'WARNING': '⚠️',
            'INFO': 'ℹ️',
            'ERROR': '💥'
        };
        
        console.log(`   ${icons[status] || '•'} ${testName}: ${message}`);
        if (details) {
            console.log(`      └─ ${details}`);
        }
        console.log('');
    }

    calculateScore() {
        const { passed, failed, warnings, total, critical } = this.results.summary;
        
        // Weighted scoring: critical failures have heavy penalty
        let score = 100;
        score -= critical * 25;
        score -= (failed - critical) * 15;
        score -= warnings * 5;
        
        score = Math.max(0, Math.min(100, score));
        this.results.score = Math.round(score);

        // Grade based on score and critical issues
        if (critical > 0) {
            this.results.grade = 'F';
        } else if (score >= 90) {
            this.results.grade = 'A';
        } else if (score >= 80) {
            this.results.grade = 'B';
        } else if (score >= 70) {
            this.results.grade = 'C';
        } else if (score >= 60) {
            this.results.grade = 'D';
        } else {
            this.results.grade = 'F';
        }

        console.log('\n' + '═'.repeat(75));
        console.log('                     SESSION HIJACKING TEST SUMMARY                     ');
        console.log('═'.repeat(75) + '\n');
        console.log(`   📊 Score: ${this.results.score}/100`);
        console.log(`   🏆 Grade: ${this.results.grade}`);
        console.log(`   ✅ Passed: ${passed}`);
        console.log(`   ❌ Failed: ${failed} (${critical} critical)`);
        console.log(`   ⚠️  Warnings: ${warnings}`);
        console.log(`   📋 Total Tests: ${total}\n`);
    }

    generateRecommendations() {
        const recommendations = [];
        
        for (const test of this.results.tests) {
            if (test.status === 'CRITICAL') {
                switch (test.test) {
                    case 'Session Token Predictability':
                        recommendations.push({
                            priority: 'CRITICAL',
                            title: 'Use Cryptographically Secure Random Session Tokens',
                            description: 'Generate session IDs using crypto.randomBytes(32) or equivalent',
                            code: "const sessionId = require('crypto').randomBytes(32).toString('hex');"
                        });
                        break;
                    case 'Session Fixation':
                        recommendations.push({
                            priority: 'CRITICAL',
                            title: 'Regenerate Session ID After Authentication',
                            description: 'Always create a new session ID after successful login',
                            code: "req.session.regenerate((err) => { /* new session */ });"
                        });
                        break;
                    case 'XSS Session Theft':
                        recommendations.push({
                            priority: 'CRITICAL',
                            title: 'Set HttpOnly Flag on All Session Cookies',
                            description: 'Prevent JavaScript access to session cookies',
                            code: "res.cookie('session', token, { httpOnly: true, secure: true, sameSite: 'strict' });"
                        });
                        break;
                    case 'Session Sidejacking':
                        recommendations.push({
                            priority: 'CRITICAL',
                            title: 'Enforce HTTPS and Secure Cookie Flag',
                            description: 'Never transmit session data over unencrypted connections',
                            code: "app.use(helmet.hsts({ maxAge: 31536000, includeSubDomains: true }));"
                        });
                        break;
                }
            } else if (test.status === 'WARNING') {
                // Add medium priority recommendations
                recommendations.push({
                    priority: 'HIGH',
                    title: `Fix: ${test.test}`,
                    description: test.details || test.message
                });
            }
        }

        this.results.recommendations = recommendations;
        
        if (recommendations.length > 0) {
            console.log('📋 RECOMMENDATIONS:\n');
            for (const rec of recommendations.slice(0, 5)) {
                console.log(`   [${rec.priority}] ${rec.title}`);
                console.log(`   └─ ${rec.description}\n`);
            }
        }
    }

    generateReports() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const reportsDir = path.join(__dirname, '../../reports/comprehensive-scan');
        
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }

        // JSON Report
        const jsonPath = path.join(reportsDir, `session-hijacking-${timestamp}.json`);
        fs.writeFileSync(jsonPath, JSON.stringify(this.results, null, 2));

        // HTML Report
        const htmlPath = path.join(reportsDir, `session-hijacking-${timestamp}.html`);
        fs.writeFileSync(htmlPath, this.generateHTMLReport());

        console.log('═'.repeat(75));
        console.log('                           REPORTS GENERATED                           ');
        console.log('═'.repeat(75) + '\n');
        console.log(`   📄 JSON: ${jsonPath}`);
        console.log(`   🌐 HTML: ${htmlPath}\n`);
    }

    generateHTMLReport() {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Session Hijacking Security Report - ${this.results.target}</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0a0a0f; color: #e0e0e0; line-height: 1.6; }
        .container { max-width: 1200px; margin: 0 auto; padding: 2rem; }
        h1 { color: #00ff88; margin-bottom: 0.5rem; }
        h2 { color: #00d4ff; margin: 2rem 0 1rem; border-bottom: 2px solid #1a1a2e; padding-bottom: 0.5rem; }
        .header { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); padding: 2rem; border-radius: 12px; margin-bottom: 2rem; }
        .target { color: #ffd700; font-size: 1.2rem; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin: 2rem 0; }
        .stat { background: #1a1a2e; padding: 1.5rem; border-radius: 8px; text-align: center; }
        .stat-value { font-size: 2.5rem; font-weight: bold; }
        .stat-label { color: #888; font-size: 0.9rem; margin-top: 0.5rem; }
        .grade-A { color: #00ff88; } .grade-B { color: #88ff00; } .grade-C { color: #ffcc00; }
        .grade-D { color: #ff8800; } .grade-F { color: #ff0044; }
        .test { background: #1a1a2e; padding: 1rem; border-radius: 8px; margin: 0.5rem 0; border-left: 4px solid #333; }
        .test-PASS { border-color: #00ff88; } .test-FAIL { border-color: #ff0044; }
        .test-CRITICAL { border-color: #ff0044; background: rgba(255,0,68,0.1); }
        .test-WARNING { border-color: #ffcc00; } .test-INFO { border-color: #00d4ff; }
        .test-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
        .test-name { font-weight: 600; }
        .badge { padding: 0.25rem 0.75rem; border-radius: 4px; font-size: 0.8rem; font-weight: 600; }
        .badge-PASS { background: #00ff88; color: #000; } .badge-FAIL { background: #ff0044; color: #fff; }
        .badge-CRITICAL { background: #ff0044; color: #fff; } .badge-WARNING { background: #ffcc00; color: #000; }
        .badge-INFO { background: #00d4ff; color: #000; } .badge-ERROR { background: #888; color: #fff; }
        .vulnerability { background: rgba(255,0,68,0.2); border: 1px solid #ff0044; padding: 1rem; border-radius: 8px; margin: 0.5rem 0; }
        .recommendation { background: rgba(0,255,136,0.1); border: 1px solid #00ff88; padding: 1rem; border-radius: 8px; margin: 0.5rem 0; }
        code { background: #2a2a3e; padding: 0.5rem 1rem; border-radius: 4px; display: block; margin-top: 0.5rem; font-family: 'Fira Code', monospace; overflow-x: auto; }
        .timestamp { color: #666; font-size: 0.8rem; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔐 Session Hijacking Security Report</h1>
            <p class="target">Target: ${this.results.target}</p>
            <p class="timestamp">Generated: ${this.results.timestamp}</p>
        </div>

        <div class="summary">
            <div class="stat">
                <div class="stat-value grade-${this.results.grade}">${this.results.grade}</div>
                <div class="stat-label">Security Grade</div>
            </div>
            <div class="stat">
                <div class="stat-value">${this.results.score}</div>
                <div class="stat-label">Score / 100</div>
            </div>
            <div class="stat">
                <div class="stat-value" style="color: #00ff88;">${this.results.summary.passed}</div>
                <div class="stat-label">Tests Passed</div>
            </div>
            <div class="stat">
                <div class="stat-value" style="color: #ff0044;">${this.results.summary.failed}</div>
                <div class="stat-label">Tests Failed</div>
            </div>
            <div class="stat">
                <div class="stat-value" style="color: #ffcc00;">${this.results.summary.warnings}</div>
                <div class="stat-label">Warnings</div>
            </div>
        </div>

        ${this.results.vulnerabilities.length > 0 ? `
        <h2>🚨 Vulnerabilities Found</h2>
        ${this.results.vulnerabilities.map(v => `
            <div class="vulnerability">
                <strong>${v.type}</strong> <span class="badge badge-${v.severity}">${v.severity}</span>
                <p>${v.description}</p>
                <p><strong>Impact:</strong> ${v.impact}</p>
            </div>
        `).join('')}
        ` : ''}

        <h2>📋 Test Results</h2>
        ${this.results.tests.map(t => `
            <div class="test test-${t.status}">
                <div class="test-header">
                    <span class="test-name">${t.test}</span>
                    <span class="badge badge-${t.status}">${t.status}</span>
                </div>
                <p>${t.message}</p>
                ${t.details ? `<p><em>${t.details}</em></p>` : ''}
            </div>
        `).join('')}

        ${this.results.recommendations.length > 0 ? `
        <h2>💡 Recommendations</h2>
        ${this.results.recommendations.map(r => `
            <div class="recommendation">
                <strong>[${r.priority}] ${r.title}</strong>
                <p>${r.description}</p>
                ${r.code ? `<code>${r.code}</code>` : ''}
            </div>
        `).join('')}
        ` : ''}
    </div>
</body>
</html>`;
    }
}

// Main execution
if (require.main === module) {
    const targetUrl = process.argv[2];
    
    if (!targetUrl) {
        console.error('\n❌ Usage: node session-hijacking-test.js <target-url>\n');
        console.error('Example: node session-hijacking-test.js https://example.com\n');
        process.exit(1);
    }

    const tester = new SessionHijackingTester(targetUrl);
    tester.runAllTests()
        .then(results => {
            if (results.summary.critical > 0) {
                process.exit(2); // Critical vulnerabilities found
            } else if (results.summary.failed > 0) {
                process.exit(1); // Some tests failed
            }
            process.exit(0);
        })
        .catch(error => {
            console.error('❌ Test execution failed:', error.message);
            process.exit(1);
        });
}

module.exports = SessionHijackingTester;

