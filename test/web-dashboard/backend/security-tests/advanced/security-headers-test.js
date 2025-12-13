/**
 * Security Headers Test
 * Comprehensive test for HTTP security headers best practices
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

class SecurityHeadersTest {
    constructor() {
        this.results = [];
        this.target = null;
        this.headers = null;
    }

    async run(targetUrl) {
        console.log('\n🛡️ Security Headers Test');
        console.log('═'.repeat(50));

        try {
            const url = new URL(targetUrl);
            this.target = targetUrl;

            // Fetch headers
            this.headers = await this.fetchHeaders(url);
            
            if (!this.headers) {
                this.addResult('Header Fetch', 'ERROR', 'Could not fetch headers');
                return this.generateReport();
            }

            // Run all header tests
            this.testStrictTransportSecurity();
            this.testContentSecurityPolicy();
            this.testXFrameOptions();
            this.testXContentTypeOptions();
            this.testXXSSProtection();
            this.testReferrerPolicy();
            this.testPermissionsPolicy();
            this.testCacheControl();
            this.testPragma();
            this.testXPermittedCrossDomainPolicies();
            this.testClearSiteData();
            this.testCrossOriginPolicies();
            this.testServerHeader();
            this.testXPoweredBy();
            this.testSetCookie();

        } catch (error) {
            this.addResult('Security Headers Test', 'ERROR', error.message);
        }

        return this.generateReport();
    }

    async fetchHeaders(url) {
        return new Promise((resolve) => {
            const client = url.protocol === 'https:' ? https : http;
            
            const options = {
                method: 'HEAD',
                hostname: url.hostname,
                port: url.port || (url.protocol === 'https:' ? 443 : 80),
                path: url.pathname + url.search,
                rejectUnauthorized: false,
                timeout: 30000 // Increased to 30 seconds
            };

            const req = client.request(options, (res) => {
                resolve(res.headers);
            });

            req.on('error', (error) => {
                resolve({ 
                    error: error.message,
                    skipped: true
                });
            });
            
            req.on('timeout', () => {
                req.destroy();
                resolve({ 
                    error: 'Request timeout',
                    skipped: true
                });
            });

            req.end();
        });
    }

    testStrictTransportSecurity() {
        const hsts = this.headers['strict-transport-security'];
        
        if (!hsts) {
            this.addResult('Strict-Transport-Security', 'FAIL', 
                'Header missing - HTTPS not enforced');
            return;
        }

        const issues = [];
        const maxAgeMatch = hsts.match(/max-age=(\d+)/);
        
        if (!maxAgeMatch) {
            issues.push('No max-age directive');
        } else {
            const maxAge = parseInt(maxAgeMatch[1]);
            if (maxAge < 31536000) {
                issues.push(`max-age too short (${maxAge}s, recommend 31536000)`);
            }
        }

        if (!hsts.toLowerCase().includes('includesubdomains')) {
            issues.push('Missing includeSubDomains');
        }

        if (issues.length > 0) {
            this.addResult('Strict-Transport-Security', 'WARN', issues.join('; '));
        } else {
            this.addResult('Strict-Transport-Security', 'PASS', hsts);
        }
    }

    testContentSecurityPolicy() {
        const csp = this.headers['content-security-policy'];
        
        if (!csp) {
            this.addResult('Content-Security-Policy', 'FAIL', 
                'Header missing - XSS/injection attacks possible');
            return;
        }

        const issues = [];
        
        // Check for unsafe directives
        if (csp.includes("'unsafe-inline'")) {
            issues.push("Contains 'unsafe-inline' (XSS risk)");
        }
        if (csp.includes("'unsafe-eval'")) {
            issues.push("Contains 'unsafe-eval' (code injection risk)");
        }
        if (csp.includes('data:') && !csp.includes("img-src") && csp.includes("default-src")) {
            issues.push("data: URLs allowed globally");
        }

        // Check for required directives
        const requiredDirectives = ['default-src', 'script-src'];
        for (const directive of requiredDirectives) {
            if (!csp.includes(directive)) {
                issues.push(`Missing ${directive} directive`);
            }
        }

        if (issues.length > 0) {
            this.addResult('Content-Security-Policy', 'WARN', issues.join('; '));
        } else {
            this.addResult('Content-Security-Policy', 'PASS', 
                `Valid CSP (${csp.length} chars)`);
        }
    }

    testXFrameOptions() {
        const xfo = this.headers['x-frame-options'];
        
        if (!xfo) {
            // Check if CSP has frame-ancestors
            const csp = this.headers['content-security-policy'];
            if (csp && csp.includes('frame-ancestors')) {
                this.addResult('X-Frame-Options', 'PASS', 
                    'Using CSP frame-ancestors instead');
                return;
            }
            this.addResult('X-Frame-Options', 'FAIL', 
                'Header missing - Clickjacking possible');
            return;
        }

        const validValues = ['DENY', 'SAMEORIGIN'];
        const value = xfo.toUpperCase();
        
        if (validValues.includes(value)) {
            this.addResult('X-Frame-Options', 'PASS', xfo);
        } else if (value.startsWith('ALLOW-FROM')) {
            this.addResult('X-Frame-Options', 'WARN', 
                'ALLOW-FROM is deprecated - use CSP frame-ancestors');
        } else {
            this.addResult('X-Frame-Options', 'WARN', `Unknown value: ${xfo}`);
        }
    }

    testXContentTypeOptions() {
        const xcto = this.headers['x-content-type-options'];
        
        if (!xcto) {
            this.addResult('X-Content-Type-Options', 'FAIL', 
                'Header missing - MIME sniffing attacks possible');
            return;
        }

        if (xcto.toLowerCase() === 'nosniff') {
            this.addResult('X-Content-Type-Options', 'PASS', xcto);
        } else {
            this.addResult('X-Content-Type-Options', 'WARN', `Unexpected value: ${xcto}`);
        }
    }

    testXXSSProtection() {
        const xxss = this.headers['x-xss-protection'];
        
        // Note: This header is deprecated in modern browsers
        if (!xxss) {
            this.addResult('X-XSS-Protection', 'INFO', 
                'Header not set (deprecated, use CSP instead)');
            return;
        }

        if (xxss === '0') {
            this.addResult('X-XSS-Protection', 'PASS', 
                'Disabled (recommended for modern browsers)');
        } else if (xxss.includes('1') && xxss.includes('block')) {
            this.addResult('X-XSS-Protection', 'INFO', 
                'Enabled with block mode (consider disabling for modern browsers)');
        } else {
            this.addResult('X-XSS-Protection', 'WARN', 
                `Value ${xxss} may cause issues - consider 0 or 1; mode=block`);
        }
    }

    testReferrerPolicy() {
        const rp = this.headers['referrer-policy'];
        
        if (!rp) {
            this.addResult('Referrer-Policy', 'WARN', 
                'Header missing - referrer information may leak');
            return;
        }

        const secureValues = [
            'no-referrer',
            'no-referrer-when-downgrade',
            'strict-origin',
            'strict-origin-when-cross-origin'
        ];

        const values = rp.toLowerCase().split(',').map(v => v.trim());
        const isSecure = values.some(v => secureValues.includes(v));

        if (isSecure) {
            this.addResult('Referrer-Policy', 'PASS', rp);
        } else if (values.includes('unsafe-url')) {
            this.addResult('Referrer-Policy', 'FAIL', 
                'unsafe-url exposes full URL including query params');
        } else {
            this.addResult('Referrer-Policy', 'INFO', rp);
        }
    }

    testPermissionsPolicy() {
        const pp = this.headers['permissions-policy'] || 
                   this.headers['feature-policy'];
        
        if (!pp) {
            this.addResult('Permissions-Policy', 'WARN', 
                'Header missing - browser features not restricted');
            return;
        }

        const sensitiveFeatures = ['geolocation', 'camera', 'microphone', 'payment'];
        const policies = pp.toLowerCase();
        
        const unrestricted = sensitiveFeatures.filter(f => 
            !policies.includes(f) || policies.includes(`${f}=*`));

        if (unrestricted.length > 0) {
            this.addResult('Permissions-Policy', 'WARN', 
                `Sensitive features not restricted: ${unrestricted.join(', ')}`);
        } else {
            this.addResult('Permissions-Policy', 'PASS', 
                `Policy configured (${pp.length} chars)`);
        }
    }

    testCacheControl() {
        const cc = this.headers['cache-control'];
        
        if (!cc) {
            this.addResult('Cache-Control', 'INFO', 
                'Header not set - caching behavior undefined');
            return;
        }

        const sensitiveDirectives = ['no-store', 'no-cache', 'private'];
        const hasSensitive = sensitiveDirectives.some(d => cc.toLowerCase().includes(d));

        if (hasSensitive) {
            this.addResult('Cache-Control', 'PASS', cc);
        } else if (cc.toLowerCase().includes('public')) {
            this.addResult('Cache-Control', 'WARN', 
                'Public caching enabled - ensure no sensitive data');
        } else {
            this.addResult('Cache-Control', 'INFO', cc);
        }
    }

    testPragma() {
        const pragma = this.headers['pragma'];
        const cc = this.headers['cache-control'];
        
        if (pragma === 'no-cache') {
            this.addResult('Pragma', 'PASS', 'no-cache (HTTP/1.0 compatibility)');
        } else if (!cc) {
            this.addResult('Pragma', 'INFO', 
                'Pragma header not set (use Cache-Control for HTTP/1.1)');
        } else {
            this.addResult('Pragma', 'INFO', pragma || 'Not set');
        }
    }

    testXPermittedCrossDomainPolicies() {
        const xpcdp = this.headers['x-permitted-cross-domain-policies'];
        
        if (!xpcdp) {
            this.addResult('X-Permitted-Cross-Domain-Policies', 'INFO', 
                'Header not set (Adobe Flash/PDF policy)');
            return;
        }

        if (xpcdp.toLowerCase() === 'none') {
            this.addResult('X-Permitted-Cross-Domain-Policies', 'PASS', xpcdp);
        } else if (xpcdp.toLowerCase() === 'master-only') {
            this.addResult('X-Permitted-Cross-Domain-Policies', 'INFO', xpcdp);
        } else {
            this.addResult('X-Permitted-Cross-Domain-Policies', 'WARN', 
                `Value "${xpcdp}" may be too permissive`);
        }
    }

    testClearSiteData() {
        const csd = this.headers['clear-site-data'];
        
        if (csd) {
            this.addResult('Clear-Site-Data', 'INFO', 
                `Present: ${csd} (used for logout/privacy)`);
        }
        // Not having this header is fine for normal pages
    }

    testCrossOriginPolicies() {
        // COEP, COOP, CORP
        const coep = this.headers['cross-origin-embedder-policy'];
        const coop = this.headers['cross-origin-opener-policy'];
        const corp = this.headers['cross-origin-resource-policy'];

        if (coep) {
            if (coep === 'require-corp') {
                this.addResult('Cross-Origin-Embedder-Policy', 'PASS', coep);
            } else {
                this.addResult('Cross-Origin-Embedder-Policy', 'INFO', coep);
            }
        }

        if (coop) {
            if (coop === 'same-origin') {
                this.addResult('Cross-Origin-Opener-Policy', 'PASS', coop);
            } else {
                this.addResult('Cross-Origin-Opener-Policy', 'INFO', coop);
            }
        }

        if (corp) {
            if (corp === 'same-origin' || corp === 'same-site') {
                this.addResult('Cross-Origin-Resource-Policy', 'PASS', corp);
            } else {
                this.addResult('Cross-Origin-Resource-Policy', 'INFO', corp);
            }
        }

        if (!coep && !coop && !corp) {
            this.addResult('Cross-Origin Policies', 'INFO', 
                'No COEP/COOP/CORP headers (may be needed for cross-origin isolation)');
        }
    }

    testServerHeader() {
        const server = this.headers['server'];
        
        if (!server) {
            this.addResult('Server Header', 'PASS', 'Not exposed (good)');
            return;
        }

        // Check for version disclosure
        const versionPattern = /\d+\.\d+/;
        if (versionPattern.test(server)) {
            this.addResult('Server Header', 'WARN', 
                `Version disclosed: ${server} - consider removing`);
        } else {
            this.addResult('Server Header', 'INFO', 
                `Present: ${server} (consider removing)`);
        }
    }

    testXPoweredBy() {
        const xpb = this.headers['x-powered-by'];
        
        if (!xpb) {
            this.addResult('X-Powered-By', 'PASS', 'Not exposed (good)');
        } else {
            this.addResult('X-Powered-By', 'FAIL', 
                `Technology disclosed: ${xpb} - REMOVE THIS HEADER`);
        }
    }

    testSetCookie() {
        const setCookie = this.headers['set-cookie'];
        
        if (!setCookie) {
            this.addResult('Set-Cookie Security', 'INFO', 'No cookies set');
            return;
        }

        const cookies = Array.isArray(setCookie) ? setCookie : [setCookie];
        const issues = [];

        cookies.forEach((cookie, i) => {
            const cookieLower = cookie.toLowerCase();
            const cookieIssues = [];

            if (!cookieLower.includes('httponly')) {
                cookieIssues.push('Missing HttpOnly');
            }
            if (!cookieLower.includes('secure')) {
                cookieIssues.push('Missing Secure');
            }
            if (!cookieLower.includes('samesite')) {
                cookieIssues.push('Missing SameSite');
            }

            if (cookieIssues.length > 0) {
                issues.push(`Cookie ${i + 1}: ${cookieIssues.join(', ')}`);
            }
        });

        if (issues.length > 0) {
            this.addResult('Set-Cookie Security', 'WARN', issues.join('; '));
        } else {
            this.addResult('Set-Cookie Security', 'PASS', 
                `${cookies.length} cookie(s) with proper flags`);
        }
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

    generateReport() {
        const passed = this.results.filter(r => r.status === 'PASS').length;
        const failed = this.results.filter(r => r.status === 'FAIL').length;
        const warnings = this.results.filter(r => r.status === 'WARN').length;

        console.log('\n' + '═'.repeat(50));
        console.log(`📊 Security Headers Summary:`);
        console.log(`   ✅ Passed: ${passed}`);
        console.log(`   ❌ Failed: ${failed}`);
        console.log(`   ⚠️ Warnings: ${warnings}`);
        
        // Calculate grade
        const total = this.results.filter(r => 
            ['PASS', 'FAIL', 'WARN'].includes(r.status)).length;
        const score = ((passed * 1 + warnings * 0.5) / total) * 100;
        
        let grade;
        if (score >= 90) grade = 'A';
        else if (score >= 80) grade = 'B';
        else if (score >= 70) grade = 'C';
        else if (score >= 60) grade = 'D';
        else grade = 'F';

        console.log(`   📈 Grade: ${grade} (${score.toFixed(1)}%)`);
        console.log('═'.repeat(50));

        return {
            success: failed === 0,
            target: this.target,
            results: this.results,
            summary: { passed, failed, warnings, grade, score }
        };
    }
}

module.exports = SecurityHeadersTest;

// CLI execution
if (require.main === module) {
    const target = process.argv[2] || 'https://example.com';
    const test = new SecurityHeadersTest();
    test.run(target).then(report => {
        process.exit(report.success ? 0 : 1);
    });
}
