#!/usr/bin/env node

/**
 * Clickjacking Protection Test
 * Comprehensive test for clickjacking/UI redressing vulnerabilities
 * 
 * Tests include:
 * 1. X-Frame-Options Header Check
 * 2. Content-Security-Policy frame-ancestors Check
 * 3. Frame Busting JavaScript Detection
 * 4. Double Framing Bypass Test
 * 5. Sandbox Attribute Bypass
 * 6. Multi-Step Clickjacking Potential
 * 7. Drag-and-Drop Jackings
 * 8. Touch-based Clickjacking
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

class ClickjackingProtectionTester {
    constructor(targetUrl) {
        this.targetUrl = targetUrl;
        this.results = {
            timestamp: new Date().toISOString(),
            target: targetUrl,
            testType: 'Clickjacking Protection Test',
            tests: [],
            summary: { total: 0, passed: 0, failed: 0, warnings: 0, critical: 0 },
            grade: '',
            score: 0,
            vulnerabilities: []
        };
    }

    async runAllTests() {
        console.log('\n╔══════════════════════════════════════════════════════════════════════════╗');
        console.log('║           🖱️ CLICKJACKING PROTECTION TEST SUITE 🖱️                        ║');
        console.log('╚══════════════════════════════════════════════════════════════════════════╝\n');
        console.log(`🎯 Target: ${this.targetUrl}\n`);

        await this.testXFrameOptionsHeader();
        await this.testCSPFrameAncestors();
        await this.testFrameBustingJavaScript();
        await this.testDoubleFraingBypass();
        await this.testSandboxBypass();
        await this.testSensitivePageFraming();
        await this.testMobileClickjacking();
        await this.testCombinedProtection();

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
                    'User-Agent': 'ClickjackingTester/1.0',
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

    // Test 1: X-Frame-Options Header Check
    async testXFrameOptionsHeader() {
        console.log('🔍 Test 1: X-Frame-Options Header');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const xfo = response.headers['x-frame-options'];
            
            if (!xfo) {
                this.addResult('X-Frame-Options Header', 'FAIL',
                    'X-Frame-Options header is missing', 'high');
                this.results.vulnerabilities.push({
                    type: 'Missing X-Frame-Options',
                    severity: 'HIGH',
                    recommendation: 'Add X-Frame-Options: DENY or SAMEORIGIN'
                });
            } else {
                const value = xfo.toUpperCase();
                
                if (value === 'DENY') {
                    this.addResult('X-Frame-Options Header', 'PASS',
                        `X-Frame-Options: ${xfo} - Strongest protection`, 'low');
                } else if (value === 'SAMEORIGIN') {
                    this.addResult('X-Frame-Options Header', 'PASS',
                        `X-Frame-Options: ${xfo} - Good protection`, 'low');
                } else if (value.startsWith('ALLOW-FROM')) {
                    this.addResult('X-Frame-Options Header', 'WARNING',
                        `X-Frame-Options: ${xfo} - ALLOW-FROM is deprecated`, 'medium');
                } else {
                    this.addResult('X-Frame-Options Header', 'WARNING',
                        `X-Frame-Options: ${xfo} - Unknown value`, 'medium');
                }
            }
        } catch (error) {
            this.addResult('X-Frame-Options Header', 'ERROR', error.message, 'low');
        }
    }

    // Test 2: Content-Security-Policy frame-ancestors
    async testCSPFrameAncestors() {
        console.log('🔍 Test 2: CSP frame-ancestors Directive');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const csp = response.headers['content-security-policy'] || 
                        response.headers['content-security-policy-report-only'];
            
            if (!csp) {
                this.addResult('CSP frame-ancestors', 'WARNING',
                    'No Content-Security-Policy header found', 'medium');
                return;
            }

            const frameAncestorsMatch = csp.match(/frame-ancestors\s+([^;]+)/i);
            
            if (!frameAncestorsMatch) {
                this.addResult('CSP frame-ancestors', 'WARNING',
                    'CSP exists but missing frame-ancestors directive', 'medium');
            } else {
                const ancestors = frameAncestorsMatch[1].trim().toLowerCase();
                
                if (ancestors === "'none'" || ancestors === 'none') {
                    this.addResult('CSP frame-ancestors', 'PASS',
                        `frame-ancestors: ${ancestors} - Strongest protection`, 'low');
                } else if (ancestors === "'self'" || ancestors === 'self') {
                    this.addResult('CSP frame-ancestors', 'PASS',
                        `frame-ancestors: ${ancestors} - Good protection`, 'low');
                } else if (ancestors.includes('*')) {
                    this.addResult('CSP frame-ancestors', 'FAIL',
                        `frame-ancestors allows wildcard: ${ancestors}`, 'high');
                } else {
                    this.addResult('CSP frame-ancestors', 'WARNING',
                        `frame-ancestors: ${ancestors} - Review allowed sources`, 'medium');
                }
            }
        } catch (error) {
            this.addResult('CSP frame-ancestors', 'ERROR', error.message, 'low');
        }
    }

    // Test 3: Frame Busting JavaScript Detection
    async testFrameBustingJavaScript() {
        console.log('🔍 Test 3: Frame Busting JavaScript');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const body = response.body;
            
            const frameBustingPatterns = [
                /if\s*\(\s*(?:window\.)?top\s*[!=]==?\s*(?:window\.)?self\s*\)/i,
                /if\s*\(\s*(?:window\.)?self\s*[!=]==?\s*(?:window\.)?top\s*\)/i,
                /top\.location\s*[!=]==?\s*self\.location/i,
                /top\.location\s*[!=]==?\s*location/i,
                /parent\.frames\.length\s*[>!=]/i,
                /window\.frameElement/i,
                /top\.location\s*=\s*self\.location/i,
                /if\s*\(\s*window\.frameElement\s*\)/i
            ];

            let hasFrameBusting = false;
            const foundPatterns = [];

            for (const pattern of frameBustingPatterns) {
                if (pattern.test(body)) {
                    hasFrameBusting = true;
                    foundPatterns.push(pattern.source.substring(0, 30) + '...');
                }
            }

            if (hasFrameBusting) {
                this.addResult('Frame Busting JavaScript', 'INFO',
                    `Frame busting code detected (${foundPatterns.length} patterns)`, 'low',
                    'Note: JavaScript frame busting can be bypassed');
            } else {
                this.addResult('Frame Busting JavaScript', 'WARNING',
                    'No JavaScript frame busting detected', 'low',
                    'Consider using HTTP headers instead');
            }
        } catch (error) {
            this.addResult('Frame Busting JavaScript', 'ERROR', error.message, 'low');
        }
    }

    // Test 4: Double Framing Bypass Test
    async testDoubleFraingBypass() {
        console.log('🔍 Test 4: Double Framing Bypass');
        
        // Test if X-Frame-Options can be bypassed via double framing
        try {
            const response = await this.makeRequest(this.targetUrl);
            const xfo = response.headers['x-frame-options'];
            const csp = response.headers['content-security-policy'];
            
            // Double framing can bypass some frame busting scripts
            // X-Frame-Options: SAMEORIGIN only checks immediate parent
            
            if (xfo && xfo.toUpperCase() === 'SAMEORIGIN' && 
                (!csp || !csp.includes('frame-ancestors'))) {
                this.addResult('Double Framing Bypass', 'WARNING',
                    'SAMEORIGIN without CSP may be vulnerable to double framing', 'medium',
                    'Add CSP frame-ancestors for better protection');
            } else if (xfo && xfo.toUpperCase() === 'DENY') {
                this.addResult('Double Framing Bypass', 'PASS',
                    'DENY prevents double framing attacks', 'low');
            } else if (csp && csp.includes('frame-ancestors')) {
                this.addResult('Double Framing Bypass', 'PASS',
                    'CSP frame-ancestors provides modern protection', 'low');
            } else {
                this.addResult('Double Framing Bypass', 'FAIL',
                    'No protection against double framing attacks', 'high');
            }
        } catch (error) {
            this.addResult('Double Framing Bypass', 'ERROR', error.message, 'low');
        }
    }

    // Test 5: Sandbox Attribute Bypass
    async testSandboxBypass() {
        console.log('🔍 Test 5: Sandbox Attribute Protection');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const body = response.body;
            
            // Check if site uses sandbox on any iframes it loads
            const sandboxIframes = body.match(/<iframe[^>]*sandbox[^>]*>/gi) || [];
            const unsandboxedIframes = body.match(/<iframe(?![^>]*sandbox)[^>]*>/gi) || [];
            
            if (sandboxIframes.length > 0 && unsandboxedIframes.length === 0) {
                this.addResult('Sandbox Attribute', 'INFO',
                    `All ${sandboxIframes.length} iframes use sandbox attribute`, 'low');
            } else if (unsandboxedIframes.length > 0) {
                this.addResult('Sandbox Attribute', 'WARNING',
                    `Found ${unsandboxedIframes.length} iframes without sandbox`, 'medium');
            } else {
                this.addResult('Sandbox Attribute', 'INFO',
                    'No iframes found in page', 'low');
            }
        } catch (error) {
            this.addResult('Sandbox Attribute', 'ERROR', error.message, 'low');
        }
    }

    // Test 6: Sensitive Page Framing
    async testSensitivePageFraming() {
        console.log('🔍 Test 6: Sensitive Page Protection');
        
        const sensitivePaths = [
            '/login', '/signin', '/auth',
            '/admin', '/dashboard',
            '/account', '/profile', '/settings',
            '/payment', '/checkout', '/billing',
            '/password', '/2fa', '/mfa'
        ];

        const vulnerablePages = [];

        for (const pagePath of sensitivePaths) {
            try {
                const url = new URL(pagePath, this.targetUrl).href;
                const response = await this.makeRequest(url);
                
                if (response.statusCode === 200) {
                    const xfo = response.headers['x-frame-options'];
                    const csp = response.headers['content-security-policy'];
                    
                    if (!xfo && (!csp || !csp.includes('frame-ancestors'))) {
                        vulnerablePages.push(pagePath);
                    }
                }
            } catch (e) {
                // Page doesn't exist or error
            }
        }

        if (vulnerablePages.length > 0) {
            this.addResult('Sensitive Page Protection', 'CRITICAL',
                `Sensitive pages without frame protection: ${vulnerablePages.join(', ')}`, 'critical');
            this.results.vulnerabilities.push({
                type: 'Unprotected Sensitive Pages',
                severity: 'CRITICAL',
                pages: vulnerablePages
            });
        } else {
            this.addResult('Sensitive Page Protection', 'PASS',
                'All found sensitive pages have frame protection', 'low');
        }
    }

    // Test 7: Mobile/Touch Clickjacking
    async testMobileClickjacking() {
        console.log('🔍 Test 7: Mobile Clickjacking Considerations');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const body = response.body;
            
            // Check for mobile viewport and touch events
            const hasViewport = body.includes('viewport');
            const hasTouchEvents = /ontouchstart|touchmove|touchend/i.test(body);
            const xfo = response.headers['x-frame-options'];
            const csp = response.headers['content-security-policy'];
            
            const hasFameProtection = xfo || (csp && csp.includes('frame-ancestors'));

            if ((hasViewport || hasTouchEvents) && !hasFameProtection) {
                this.addResult('Mobile Clickjacking', 'WARNING',
                    'Mobile-optimized site without frame protection', 'medium',
                    'Touch-based attacks possible');
            } else if (hasFameProtection) {
                this.addResult('Mobile Clickjacking', 'PASS',
                    'Frame protection applies to mobile users', 'low');
            } else {
                this.addResult('Mobile Clickjacking', 'INFO',
                    'No mobile-specific content detected', 'low');
            }
        } catch (error) {
            this.addResult('Mobile Clickjacking', 'ERROR', error.message, 'low');
        }
    }

    // Test 8: Combined Protection Assessment
    async testCombinedProtection() {
        console.log('🔍 Test 8: Combined Protection Assessment');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            
            const xfo = response.headers['x-frame-options'];
            const csp = response.headers['content-security-policy'];
            const hasFrameAncestors = csp && csp.includes('frame-ancestors');
            
            let protectionLevel = 0;
            const protections = [];
            
            if (xfo) {
                protectionLevel++;
                protections.push(`X-Frame-Options: ${xfo}`);
            }
            
            if (hasFrameAncestors) {
                protectionLevel++;
                const ancestors = csp.match(/frame-ancestors\s+([^;]+)/i);
                protections.push(`CSP frame-ancestors: ${ancestors ? ancestors[1] : 'set'}`);
            }
            
            // Check body for JS frame busting
            const hasFrameBusting = /top[.\s]*(location|!=|==)|frameElement/i.test(response.body);
            if (hasFrameBusting) {
                protectionLevel += 0.5;
                protections.push('JavaScript frame busting');
            }

            if (protectionLevel >= 2) {
                this.addResult('Combined Protection', 'PASS',
                    `Strong protection with ${protections.length} layers`, 'low',
                    protections.join(', '));
            } else if (protectionLevel >= 1) {
                this.addResult('Combined Protection', 'WARNING',
                    `Single layer protection: ${protections.join(', ')}`, 'medium',
                    'Consider adding multiple layers');
            } else {
                this.addResult('Combined Protection', 'FAIL',
                    'No clickjacking protection detected!', 'high',
                    'Site is vulnerable to clickjacking attacks');
            }
        } catch (error) {
            this.addResult('Combined Protection', 'ERROR', error.message, 'low');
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
        console.log('                  CLICKJACKING PROTECTION TEST SUMMARY                    ');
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

        const jsonPath = path.join(reportsDir, `clickjacking-protection-${timestamp}.json`);
        fs.writeFileSync(jsonPath, JSON.stringify(this.results, null, 2));
        console.log(`   📄 Report: ${jsonPath}\n`);
    }
}

if (require.main === module) {
    const targetUrl = process.argv[2];
    if (!targetUrl) {
        console.error('Usage: node clickjacking-protection-test.js <target-url>');
        process.exit(1);
    }
    new ClickjackingProtectionTester(targetUrl).runAllTests().catch(console.error);
}

module.exports = ClickjackingProtectionTester;

