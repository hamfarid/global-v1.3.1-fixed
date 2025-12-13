#!/usr/bin/env node

/**
 * Cookie Security Audit Test
 * Comprehensive analysis of cookie security attributes and configurations
 * 
 * Tests include:
 * 1. HttpOnly flag verification
 * 2. Secure flag verification
 * 3. SameSite attribute analysis
 * 4. Path scope validation
 * 5. Domain scope validation
 * 6. Expiration/Max-Age configuration
 * 7. Cookie prefixes (__Secure-, __Host-)
 * 8. Third-party cookie analysis
 * 9. Cookie size limits
 * 10. Sensitive data exposure in cookies
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

class CookieSecurityAuditTester {
    constructor(targetUrl) {
        this.targetUrl = targetUrl;
        this.results = {
            timestamp: new Date().toISOString(),
            target: targetUrl,
            testType: 'Cookie Security Audit Test',
            tests: [],
            cookies: [],
            summary: { total: 0, passed: 0, failed: 0, warnings: 0, critical: 0 },
            grade: '',
            score: 0,
            vulnerabilities: [],
            recommendations: []
        };
    }

    async runAllTests() {
        console.log('\n╔══════════════════════════════════════════════════════════════════════════╗');
        console.log('║              🍪 COOKIE SECURITY AUDIT TEST SUITE 🍪                      ║');
        console.log('╚══════════════════════════════════════════════════════════════════════════╝\n');
        console.log(`🎯 Target: ${this.targetUrl}\n`);

        // First, collect all cookies from various endpoints
        await this.collectCookies();
        
        if (this.results.cookies.length === 0) {
            console.log('   ⚠️ No cookies detected from the target\n');
            this.addResult('Cookie Detection', 'INFO', 'No cookies set by the application', 'low');
        } else {
            console.log(`   📦 Collected ${this.results.cookies.length} cookie(s)\n`);
            
            // Run all security checks
            await this.testHttpOnlyFlag();
            await this.testSecureFlag();
            await this.testSameSiteAttribute();
            await this.testPathScope();
            await this.testDomainScope();
            await this.testExpirationConfig();
            await this.testCookiePrefixes();
            await this.testCookieSize();
            await this.testSensitiveDataExposure();
            await this.testCookieEncryption();
            await this.testThirdPartyCookies();
        }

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
                    'User-Agent': 'CookieSecurityAudit/1.0',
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

    async collectCookies() {
        console.log('📥 Collecting cookies from target...\n');
        
        const endpoints = [
            '',
            '/login',
            '/api/auth/login',
            '/register',
            '/dashboard',
            '/api/health'
        ];

        const allCookies = new Map();

        for (const endpoint of endpoints) {
            try {
                const url = new URL(endpoint, this.targetUrl).href;
                const response = await this.makeRequest(url);
                const cookies = response.headers['set-cookie'] || [];
                
                for (const cookieStr of cookies) {
                    const parsed = this.parseCookie(cookieStr);
                    if (parsed) {
                        allCookies.set(parsed.name, parsed);
                    }
                }

                // Try POST to login endpoint
                if (endpoint.includes('login')) {
                    const postResponse = await this.makeRequest(url, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ username: 'test', password: 'test' })
                    }).catch(() => null);
                    
                    if (postResponse) {
                        const postCookies = postResponse.headers['set-cookie'] || [];
                        for (const cookieStr of postCookies) {
                            const parsed = this.parseCookie(cookieStr);
                            if (parsed) {
                                allCookies.set(parsed.name, parsed);
                            }
                        }
                    }
                }
            } catch (e) {
                // Continue with other endpoints
            }
        }

        this.results.cookies = Array.from(allCookies.values());
    }

    parseCookie(cookieStr) {
        const parts = cookieStr.split(';').map(p => p.trim());
        const [nameValue, ...attributes] = parts;
        const [name, ...valueParts] = nameValue.split('=');
        const value = valueParts.join('=');

        if (!name) return null;

        const cookie = {
            name: name.trim(),
            value: value || '',
            raw: cookieStr,
            httpOnly: false,
            secure: false,
            sameSite: null,
            path: '/',
            domain: null,
            maxAge: null,
            expires: null,
            size: cookieStr.length
        };

        for (const attr of attributes) {
            const [attrName, ...attrValueParts] = attr.split('=');
            const attrValue = attrValueParts.join('=');
            const attrLower = attrName.toLowerCase().trim();

            switch (attrLower) {
                case 'httponly':
                    cookie.httpOnly = true;
                    break;
                case 'secure':
                    cookie.secure = true;
                    break;
                case 'samesite':
                    cookie.sameSite = attrValue?.toLowerCase() || 'lax';
                    break;
                case 'path':
                    cookie.path = attrValue || '/';
                    break;
                case 'domain':
                    cookie.domain = attrValue;
                    break;
                case 'max-age':
                    cookie.maxAge = parseInt(attrValue);
                    break;
                case 'expires':
                    cookie.expires = new Date(attrValue);
                    break;
            }
        }

        // Classify cookie type
        cookie.isSession = /session|sess|sid|token|auth|jwt|access|refresh/i.test(name);
        cookie.isTracking = /analytics|tracking|_ga|_gid|_fbp|_utm/i.test(name);
        cookie.isPreference = /theme|lang|locale|preference/i.test(name);

        return cookie;
    }

    async testHttpOnlyFlag() {
        console.log('🔍 Test 1: HttpOnly Flag Verification');
        
        const sessionCookies = this.results.cookies.filter(c => c.isSession);
        const vulnerableCookies = sessionCookies.filter(c => !c.httpOnly);

        if (sessionCookies.length === 0) {
            this.addResult('HttpOnly Flag', 'INFO', 
                'No session cookies detected', 'low');
            return;
        }

        if (vulnerableCookies.length > 0) {
            const names = vulnerableCookies.map(c => c.name).join(', ');
            this.addResult('HttpOnly Flag', 'CRITICAL',
                `Session cookies missing HttpOnly: ${names}`, 'critical',
                'JavaScript can read these cookies, enabling XSS-based theft');
            this.results.vulnerabilities.push({
                type: 'Missing HttpOnly',
                severity: 'CRITICAL',
                cookies: vulnerableCookies.map(c => c.name),
                impact: 'Session cookies exposed to XSS attacks'
            });
        } else {
            this.addResult('HttpOnly Flag', 'PASS',
                `All ${sessionCookies.length} session cookie(s) have HttpOnly flag`, 'low');
        }
    }

    async testSecureFlag() {
        console.log('🔍 Test 2: Secure Flag Verification');
        
        const isHttps = this.targetUrl.startsWith('https://');
        const sessionCookies = this.results.cookies.filter(c => c.isSession);
        const vulnerableCookies = sessionCookies.filter(c => !c.secure);

        if (sessionCookies.length === 0) {
            this.addResult('Secure Flag', 'INFO', 
                'No session cookies to verify', 'low');
            return;
        }

        if (!isHttps) {
            this.addResult('Secure Flag', 'CRITICAL',
                'Site uses HTTP - cookies transmitted in cleartext!', 'critical',
                'All cookies can be intercepted on the network');
            return;
        }

        if (vulnerableCookies.length > 0) {
            const names = vulnerableCookies.map(c => c.name).join(', ');
            this.addResult('Secure Flag', 'FAIL',
                `Session cookies missing Secure flag: ${names}`, 'high',
                'Cookies may be sent over unencrypted HTTP connections');
        } else {
            this.addResult('Secure Flag', 'PASS',
                `All ${sessionCookies.length} session cookie(s) have Secure flag`, 'low');
        }
    }

    async testSameSiteAttribute() {
        console.log('🔍 Test 3: SameSite Attribute Analysis');
        
        const sessionCookies = this.results.cookies.filter(c => c.isSession);
        
        if (sessionCookies.length === 0) {
            this.addResult('SameSite Attribute', 'INFO', 
                'No session cookies to analyze', 'low');
            return;
        }

        const analysis = {
            strict: [],
            lax: [],
            none: [],
            missing: []
        };

        for (const cookie of sessionCookies) {
            if (!cookie.sameSite) {
                analysis.missing.push(cookie.name);
            } else {
                const value = cookie.sameSite.toLowerCase();
                if (value === 'strict') analysis.strict.push(cookie.name);
                else if (value === 'lax') analysis.lax.push(cookie.name);
                else if (value === 'none') analysis.none.push(cookie.name);
            }
        }

        if (analysis.none.length > 0 || analysis.missing.length > 0) {
            const vulnCookies = [...analysis.none, ...analysis.missing].join(', ');
            this.addResult('SameSite Attribute', 'FAIL',
                `Cookies with weak/missing SameSite: ${vulnCookies}`, 'high',
                'Vulnerable to CSRF attacks');
            this.results.vulnerabilities.push({
                type: 'Weak SameSite',
                severity: 'HIGH',
                cookies: [...analysis.none, ...analysis.missing],
                impact: 'Cross-site request forgery possible'
            });
        } else if (analysis.lax.length > 0 && analysis.strict.length === 0) {
            this.addResult('SameSite Attribute', 'WARNING',
                `All session cookies use SameSite=Lax (consider Strict)`, 'medium',
                'Lax provides partial CSRF protection');
        } else if (analysis.strict.length > 0) {
            this.addResult('SameSite Attribute', 'PASS',
                `Session cookies use SameSite=Strict`, 'low');
        } else {
            this.addResult('SameSite Attribute', 'PASS',
                'SameSite attributes properly configured', 'low');
        }
    }

    async testPathScope() {
        console.log('🔍 Test 4: Path Scope Validation');
        
        const sessionCookies = this.results.cookies.filter(c => c.isSession);
        
        if (sessionCookies.length === 0) {
            this.addResult('Path Scope', 'INFO', 
                'No session cookies to analyze', 'low');
            return;
        }

        const broadScope = sessionCookies.filter(c => c.path === '/');
        const narrowScope = sessionCookies.filter(c => c.path !== '/' && c.path);

        if (broadScope.length > 0 && narrowScope.length === 0) {
            this.addResult('Path Scope', 'INFO',
                'All session cookies scoped to root path (/)', 'low',
                'Consider restricting to specific paths if possible');
        } else if (narrowScope.length > 0) {
            this.addResult('Path Scope', 'PASS',
                `${narrowScope.length} cookie(s) have restricted path scope`, 'low');
        } else {
            this.addResult('Path Scope', 'INFO',
                'Default path scope in use', 'low');
        }
    }

    async testDomainScope() {
        console.log('🔍 Test 5: Domain Scope Validation');
        
        const sessionCookies = this.results.cookies.filter(c => c.isSession);
        
        if (sessionCookies.length === 0) {
            this.addResult('Domain Scope', 'INFO', 
                'No session cookies to analyze', 'low');
            return;
        }

        const broadDomain = sessionCookies.filter(c => 
            c.domain && c.domain.startsWith('.')
        );

        if (broadDomain.length > 0) {
            const names = broadDomain.map(c => `${c.name} (${c.domain})`).join(', ');
            this.addResult('Domain Scope', 'WARNING',
                `Cookies with broad domain scope: ${names}`, 'medium',
                'Cookies available to all subdomains');
        } else {
            this.addResult('Domain Scope', 'PASS',
                'Domain scope properly restricted', 'low');
        }
    }

    async testExpirationConfig() {
        console.log('🔍 Test 6: Expiration Configuration');
        
        const sessionCookies = this.results.cookies.filter(c => c.isSession);
        
        if (sessionCookies.length === 0) {
            this.addResult('Expiration Config', 'INFO', 
                'No session cookies to analyze', 'low');
            return;
        }

        const issues = [];
        const oneDay = 24 * 60 * 60;
        const oneWeek = 7 * oneDay;

        for (const cookie of sessionCookies) {
            if (cookie.maxAge) {
                if (cookie.maxAge > oneWeek) {
                    issues.push(`${cookie.name}: Max-Age ${Math.round(cookie.maxAge/oneDay)} days (too long)`);
                }
            } else if (cookie.expires) {
                const ttl = (cookie.expires - new Date()) / 1000;
                if (ttl > oneWeek) {
                    issues.push(`${cookie.name}: Expires in ${Math.round(ttl/oneDay)} days (too long)`);
                }
            }
        }

        if (issues.length > 0) {
            this.addResult('Expiration Config', 'WARNING',
                `Long-lived session cookies detected`, 'medium',
                issues.join('; '));
        } else {
            this.addResult('Expiration Config', 'PASS',
                'Cookie expiration times are reasonable', 'low');
        }
    }

    async testCookiePrefixes() {
        console.log('🔍 Test 7: Cookie Prefix Security');
        
        const isHttps = this.targetUrl.startsWith('https://');
        const sessionCookies = this.results.cookies.filter(c => c.isSession);
        
        if (!isHttps) {
            this.addResult('Cookie Prefixes', 'INFO',
                'Cookie prefixes require HTTPS', 'low');
            return;
        }

        const securePrefixed = sessionCookies.filter(c => c.name.startsWith('__Secure-'));
        const hostPrefixed = sessionCookies.filter(c => c.name.startsWith('__Host-'));
        const unprefixed = sessionCookies.filter(c => 
            !c.name.startsWith('__Secure-') && !c.name.startsWith('__Host-')
        );

        if (hostPrefixed.length > 0) {
            this.addResult('Cookie Prefixes', 'PASS',
                `Using __Host- prefix for ${hostPrefixed.length} cookie(s) (best security)`, 'low');
        } else if (securePrefixed.length > 0) {
            this.addResult('Cookie Prefixes', 'PASS',
                `Using __Secure- prefix for ${securePrefixed.length} cookie(s)`, 'low');
        } else if (unprefixed.length > 0) {
            this.addResult('Cookie Prefixes', 'INFO',
                'Consider using __Host- or __Secure- prefixes for enhanced security', 'low',
                '__Host- ensures Secure, no Domain, Path=/');
        }
    }

    async testCookieSize() {
        console.log('🔍 Test 8: Cookie Size Analysis');
        
        const largeCookies = this.results.cookies.filter(c => c.size > 2048);
        const veryLargeCookies = this.results.cookies.filter(c => c.size > 4096);

        if (veryLargeCookies.length > 0) {
            const names = veryLargeCookies.map(c => `${c.name} (${c.size} bytes)`).join(', ');
            this.addResult('Cookie Size', 'WARNING',
                `Very large cookies detected: ${names}`, 'medium',
                'Large cookies impact performance and may be truncated');
        } else if (largeCookies.length > 0) {
            this.addResult('Cookie Size', 'INFO',
                `${largeCookies.length} cookie(s) exceed 2KB`, 'low');
        } else {
            this.addResult('Cookie Size', 'PASS',
                'All cookies within reasonable size limits', 'low');
        }
    }

    async testSensitiveDataExposure() {
        console.log('🔍 Test 9: Sensitive Data Exposure Check');
        
        const sensitivePatterns = [
            /password/i, /passwd/i, /secret/i, /api[_-]?key/i,
            /credit/i, /card/i, /ssn/i, /social/i,
            /token=[^;]{100,}/i, // Very long tokens might contain data
            /\braw=[^;]+email/i,
            /\bdata=[^;]+user/i
        ];

        const issues = [];

        for (const cookie of this.results.cookies) {
            // Check cookie name
            for (const pattern of sensitivePatterns) {
                if (pattern.test(cookie.name) || pattern.test(cookie.value)) {
                    issues.push({
                        cookie: cookie.name,
                        issue: `Potentially sensitive: matches pattern ${pattern}`
                    });
                    break;
                }
            }

            // Check if value looks like base64 encoded JSON with sensitive data
            try {
                const decoded = Buffer.from(cookie.value, 'base64').toString();
                if (/password|secret|key|token/i.test(decoded)) {
                    issues.push({
                        cookie: cookie.name,
                        issue: 'Base64-encoded value may contain sensitive data'
                    });
                }
            } catch (e) {
                // Not base64
            }

            // Check for unencrypted email/user data
            if (/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(cookie.value)) {
                issues.push({
                    cookie: cookie.name,
                    issue: 'Email address detected in cookie value'
                });
            }
        }

        if (issues.length > 0) {
            this.addResult('Sensitive Data Exposure', 'WARNING',
                `${issues.length} potential sensitive data issue(s) found`, 'high',
                issues.map(i => `${i.cookie}: ${i.issue}`).join('; '));
        } else {
            this.addResult('Sensitive Data Exposure', 'PASS',
                'No obvious sensitive data in cookies', 'low');
        }
    }

    async testCookieEncryption() {
        console.log('🔍 Test 10: Cookie Encryption Analysis');
        
        const sessionCookies = this.results.cookies.filter(c => c.isSession);
        
        if (sessionCookies.length === 0) {
            this.addResult('Cookie Encryption', 'INFO', 
                'No session cookies to analyze', 'low');
            return;
        }

        const encrypted = [];
        const unencrypted = [];

        for (const cookie of sessionCookies) {
            const value = cookie.value;
            
            // Check for common encryption patterns
            const isJWT = value.split('.').length === 3 && /^eyJ/.test(value);
            const isEncrypted = /^[A-Za-z0-9+/=]{32,}$/.test(value) || 
                               /^[a-f0-9]{32,}$/i.test(value);
            const isPlainText = /^[a-z0-9_-]+$/i.test(value) && value.length < 32;

            if (isJWT || isEncrypted) {
                encrypted.push(cookie.name);
            } else if (isPlainText && cookie.value.length > 0) {
                unencrypted.push(cookie.name);
            }
        }

        if (unencrypted.length > 0) {
            this.addResult('Cookie Encryption', 'WARNING',
                `Potentially unencrypted cookies: ${unencrypted.join(', ')}`, 'medium',
                'Session identifiers should be random and opaque');
        } else {
            this.addResult('Cookie Encryption', 'PASS',
                'Session cookies appear properly encrypted/hashed', 'low');
        }
    }

    async testThirdPartyCookies() {
        console.log('🔍 Test 11: Third-Party Cookie Analysis');
        
        const trackingCookies = this.results.cookies.filter(c => c.isTracking);

        if (trackingCookies.length > 0) {
            const names = trackingCookies.map(c => c.name).join(', ');
            this.addResult('Third-Party Cookies', 'INFO',
                `Tracking cookies detected: ${names}`, 'low',
                'Consider privacy implications and consent requirements');
        } else {
            this.addResult('Third-Party Cookies', 'PASS',
                'No third-party tracking cookies detected', 'low');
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
                if (status === 'CRITICAL') this.results.summary.critical++;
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

        console.log('\n' + '═'.repeat(75));
        console.log('                     COOKIE SECURITY AUDIT SUMMARY                       ');
        console.log('═'.repeat(75) + '\n');
        console.log(`   📊 Score: ${this.results.score}/100 | 🏆 Grade: ${this.results.grade}`);
        console.log(`   🍪 Cookies Analyzed: ${this.results.cookies.length}`);
        console.log(`   ✅ Passed: ${passed} | ❌ Failed: ${failed} | ⚠️ Warnings: ${warnings}\n`);
    }

    generateRecommendations() {
        const recommendations = [];
        
        for (const test of this.results.tests) {
            if (test.status === 'CRITICAL' || test.status === 'FAIL') {
                if (test.test.includes('HttpOnly')) {
                    recommendations.push({
                        priority: 'CRITICAL',
                        title: 'Add HttpOnly flag to session cookies',
                        code: "res.cookie('session', token, { httpOnly: true });"
                    });
                }
                if (test.test.includes('Secure')) {
                    recommendations.push({
                        priority: 'HIGH',
                        title: 'Add Secure flag to session cookies',
                        code: "res.cookie('session', token, { secure: true });"
                    });
                }
                if (test.test.includes('SameSite')) {
                    recommendations.push({
                        priority: 'HIGH',
                        title: 'Set SameSite attribute to Strict or Lax',
                        code: "res.cookie('session', token, { sameSite: 'strict' });"
                    });
                }
            }
        }

        this.results.recommendations = recommendations;
    }

    generateReports() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const reportsDir = path.join(__dirname, '../../reports/comprehensive-scan');
        
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }

        const jsonPath = path.join(reportsDir, `cookie-security-audit-${timestamp}.json`);
        fs.writeFileSync(jsonPath, JSON.stringify(this.results, null, 2));
        console.log(`   📄 Report: ${jsonPath}\n`);
    }
}

if (require.main === module) {
    const targetUrl = process.argv[2];
    if (!targetUrl) {
        console.error('Usage: node cookie-security-audit-test.js <target-url>');
        process.exit(1);
    }
    new CookieSecurityAuditTester(targetUrl).runAllTests().catch(console.error);
}

module.exports = CookieSecurityAuditTester;

