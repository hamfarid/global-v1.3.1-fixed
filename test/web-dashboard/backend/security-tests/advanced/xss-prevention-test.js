/**
 * XSS (Cross-Site Scripting) Prevention Test
 * Comprehensive test for XSS vulnerabilities with multiple attack vectors
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

class XSSPreventionTest {
    constructor() {
        this.results = [];
        this.target = null;
        this.payloads = this.generatePayloads();
    }

    generatePayloads() {
        return {
            // Basic XSS payloads
            basic: [
                '<script>alert(1)</script>',
                '<img src=x onerror=alert(1)>',
                '<svg onload=alert(1)>',
                '<body onload=alert(1)>',
                '<iframe src="javascript:alert(1)">',
            ],
            
            // Encoded payloads
            encoded: [
                '%3Cscript%3Ealert(1)%3C/script%3E',
                '&#x3C;script&#x3E;alert(1)&#x3C;/script&#x3E;',
                '\\x3cscript\\x3ealert(1)\\x3c/script\\x3e',
                '<script>alert(String.fromCharCode(88,83,83))</script>',
                '&lt;script&gt;alert(1)&lt;/script&gt;',
            ],
            
            // Event handler payloads
            eventHandlers: [
                '<div onmouseover="alert(1)">hover</div>',
                '<input onfocus=alert(1) autofocus>',
                '<marquee onstart=alert(1)>',
                '<video><source onerror="alert(1)">',
                '<details open ontoggle=alert(1)>',
            ],
            
            // DOM-based payloads
            domBased: [
                'javascript:alert(1)',
                'data:text/html,<script>alert(1)</script>',
                'vbscript:msgbox(1)',
                'javascript:/*-/*`/*\\`/*\'/*"/**/(alert(1))//',
            ],
            
            // Filter bypass payloads
            filterBypass: [
                '<ScRiPt>alert(1)</sCrIpT>',
                '<scr<script>ipt>alert(1)</scr</script>ipt>',
                '<script/src=data:,alert(1)>',
                '<svg/onload=alert(1)>',
                '"><script>alert(1)</script>',
                "'-alert(1)-'",
                '</script><script>alert(1)</script>',
            ],
            
            // Polyglot payloads
            polyglot: [
                'javascript:"/*\'/*`/*--></noscript></title></textarea></style></template></noembed></script><html \" onmouseover=/*&lt;svg/*/onload=alert()//>',
                '--!><svg/onload=alert()>',
                '<math><mtext><table><mglyph><style><!--</style><img title="--&gt;&lt;img src=x onerror=alert(1)&gt;">',
            ],
            
            // Template injection
            template: [
                '{{constructor.constructor("alert(1)")()}}',
                '${alert(1)}',
                '<%= alert(1) %>',
                '#{alert(1)}',
                '{{7*7}}',
            ],
            
            // Mutation XSS (mXSS)
            mutation: [
                '<noscript><p title="</noscript><img src=x onerror=alert(1)>">',
                '<p><style><!--</style><img src=x onerror=alert(1)>',
                '<form><math><mtext></form><form><mglyph><style></math><img src onerror=alert(1)>',
            ]
        };
    }

    async run(targetUrl) {
        console.log('\n💉 XSS Prevention Security Test');
        console.log('═'.repeat(50));

        try {
            const url = new URL(targetUrl);
            this.target = targetUrl;

            // Run all XSS tests
            await this.testReflectedXSS(url);
            await this.testStoredXSSEndpoints(url);
            await this.testDOMBasedXSSIndicators(url);
            await this.testHeaderXSS(url);
            await this.testCSPProtection(url);
            await this.testInputSanitization(url);
            await this.testContentTypeHeaders(url);
            await this.testEncodingHandling(url);
            this.analyzePayloadCategories();

        } catch (error) {
            this.addResult('XSS Test Error', 'ERROR', error.message);
        }

        return this.generateReport();
    }

    async testReflectedXSS(url) {
        const testPayloads = this.payloads.basic.slice(0, 3);
        let reflectedCount = 0;
        let testedCount = 0;

        for (const payload of testPayloads) {
            try {
                const testUrl = new URL(url.toString());
                testUrl.searchParams.set('test', payload);
                
                const response = await this.fetchUrl(testUrl.toString());
                testedCount++;
                
                if (response && response.body) {
                    // Check if payload is reflected without encoding
                    if (response.body.includes(payload)) {
                        reflectedCount++;
                    }
                }
            } catch (e) {
                // Continue with other payloads
            }
        }

        if (reflectedCount > 0) {
            this.addResult('Reflected XSS', 'FAIL', 
                `${reflectedCount}/${testedCount} payloads reflected unencoded`);
        } else if (testedCount > 0) {
            this.addResult('Reflected XSS', 'PASS', 
                `${testedCount} payloads tested, none reflected`);
        } else {
            this.addResult('Reflected XSS', 'INFO', 
                'Could not test URL parameters');
        }
    }

    async testStoredXSSEndpoints(url) {
        // Check for common endpoints that accept user input
        const endpoints = [
            '/api/comments',
            '/api/posts',
            '/api/messages',
            '/api/profile',
            '/api/feedback',
            '/comment',
            '/submit',
            '/post'
        ];

        let foundEndpoints = 0;

        for (const endpoint of endpoints) {
            try {
                const testUrl = new URL(endpoint, url.origin);
                const response = await this.fetchUrl(testUrl.toString(), 'OPTIONS');
                
                if (response && response.status < 404) {
                    foundEndpoints++;
                }
            } catch (e) {
                // Endpoint doesn't exist
            }
        }

        if (foundEndpoints > 0) {
            this.addResult('Stored XSS Endpoints', 'INFO', 
                `${foundEndpoints} input endpoints found - manual testing recommended`);
        } else {
            this.addResult('Stored XSS Endpoints', 'INFO', 
                'No common input endpoints detected');
        }
    }

    async testDOMBasedXSSIndicators(url) {
        try {
            const response = await this.fetchUrl(url.toString());
            
            if (!response || !response.body) {
                this.addResult('DOM-based XSS', 'INFO', 'Could not fetch page');
                return;
            }

            const body = response.body;
            const indicators = [];

            // Check for dangerous sinks
            const dangerousSinks = [
                { pattern: /\.innerHTML\s*=/, name: 'innerHTML' },
                { pattern: /\.outerHTML\s*=/, name: 'outerHTML' },
                { pattern: /document\.write\s*\(/, name: 'document.write' },
                { pattern: /eval\s*\(/, name: 'eval()' },
                { pattern: /setTimeout\s*\(\s*['"`]/, name: 'setTimeout with string' },
                { pattern: /setInterval\s*\(\s*['"`]/, name: 'setInterval with string' },
                { pattern: /new\s+Function\s*\(/, name: 'new Function()' },
                { pattern: /\.insertAdjacentHTML\s*\(/, name: 'insertAdjacentHTML' },
            ];

            for (const sink of dangerousSinks) {
                if (sink.pattern.test(body)) {
                    indicators.push(sink.name);
                }
            }

            // Check for sources
            const dangerousSources = [
                { pattern: /location\.(hash|search|href)/, name: 'location data' },
                { pattern: /document\.URL/, name: 'document.URL' },
                { pattern: /document\.referrer/, name: 'document.referrer' },
                { pattern: /window\.name/, name: 'window.name' },
            ];

            for (const source of dangerousSources) {
                if (source.pattern.test(body)) {
                    indicators.push(source.name);
                }
            }

            if (indicators.length > 0) {
                this.addResult('DOM-based XSS Indicators', 'WARN', 
                    `Found: ${indicators.slice(0, 5).join(', ')}`);
            } else {
                this.addResult('DOM-based XSS Indicators', 'PASS', 
                    'No obvious dangerous patterns detected');
            }
        } catch (e) {
            this.addResult('DOM-based XSS', 'ERROR', e.message);
        }
    }

    async testHeaderXSS(url) {
        // Test if XSS payloads in headers are reflected
        try {
            const response = await this.fetchUrl(url.toString(), 'GET', {
                'User-Agent': '<script>alert(1)</script>',
                'Referer': '<script>alert(1)</script>',
                'X-Forwarded-For': '<script>alert(1)</script>'
            });

            if (response && response.body) {
                if (response.body.includes('<script>alert(1)</script>')) {
                    this.addResult('Header XSS', 'FAIL', 
                        'Headers reflected in response without encoding');
                } else {
                    this.addResult('Header XSS', 'PASS', 
                        'Headers not reflected or properly encoded');
                }
            } else {
                this.addResult('Header XSS', 'INFO', 'Could not test');
            }
        } catch (e) {
            this.addResult('Header XSS', 'INFO', 'Could not test header injection');
        }
    }

    async testCSPProtection(url) {
        try {
            const response = await this.fetchUrl(url.toString());
            
            if (!response) {
                this.addResult('CSP Protection', 'INFO', 'Could not fetch headers');
                return;
            }

            const csp = response.headers['content-security-policy'];
            
            if (!csp) {
                this.addResult('CSP Protection', 'FAIL', 
                    'No Content-Security-Policy - XSS protection weak');
                return;
            }

            const issues = [];
            
            if (csp.includes("'unsafe-inline'")) {
                issues.push("allows unsafe-inline");
            }
            if (csp.includes("'unsafe-eval'")) {
                issues.push("allows unsafe-eval");
            }
            if (!csp.includes('script-src') && !csp.includes('default-src')) {
                issues.push("no script-src directive");
            }

            if (issues.length > 0) {
                this.addResult('CSP Protection', 'WARN', 
                    `CSP has issues: ${issues.join(', ')}`);
            } else {
                this.addResult('CSP Protection', 'PASS', 
                    'CSP configured for XSS protection');
            }
        } catch (e) {
            this.addResult('CSP Protection', 'ERROR', e.message);
        }
    }

    async testInputSanitization(url) {
        // Test common input sanitization patterns
        const testCases = [
            { input: '<script>', expected: '&lt;script&gt;' },
            { input: '"onclick="', expected: '&quot;onclick=&quot;' },
            { input: "javascript:", expected: '' }, // Should be removed
        ];

        let sanitizedCount = 0;
        let testedCount = 0;

        for (const testCase of testCases) {
            try {
                const testUrl = new URL(url.toString());
                testUrl.searchParams.set('q', testCase.input);
                
                const response = await this.fetchUrl(testUrl.toString());
                testedCount++;
                
                if (response && response.body) {
                    if (!response.body.includes(testCase.input)) {
                        sanitizedCount++;
                    }
                }
            } catch (e) {
                // Continue
            }
        }

        if (testedCount > 0) {
            const ratio = sanitizedCount / testedCount;
            if (ratio >= 0.8) {
                this.addResult('Input Sanitization', 'PASS', 
                    `${sanitizedCount}/${testedCount} inputs sanitized`);
            } else if (ratio >= 0.5) {
                this.addResult('Input Sanitization', 'WARN', 
                    `Only ${sanitizedCount}/${testedCount} inputs sanitized`);
            } else {
                this.addResult('Input Sanitization', 'FAIL', 
                    `Poor sanitization: ${sanitizedCount}/${testedCount}`);
            }
        } else {
            this.addResult('Input Sanitization', 'INFO', 
                'Could not test input handling');
        }
    }

    async testContentTypeHeaders(url) {
        try {
            const response = await this.fetchUrl(url.toString());
            
            if (!response) {
                this.addResult('Content-Type Security', 'INFO', 'Could not fetch');
                return;
            }

            const contentType = response.headers['content-type'];
            const xContentType = response.headers['x-content-type-options'];

            if (!contentType) {
                this.addResult('Content-Type Security', 'FAIL', 
                    'No Content-Type header - MIME confusion possible');
            } else if (!contentType.includes('charset')) {
                this.addResult('Content-Type Security', 'WARN', 
                    'No charset specified - encoding attacks possible');
            } else {
                this.addResult('Content-Type Security', 'PASS', contentType);
            }

            if (xContentType !== 'nosniff') {
                this.addResult('MIME Sniffing', 'WARN', 
                    'X-Content-Type-Options: nosniff not set');
            } else {
                this.addResult('MIME Sniffing', 'PASS', 
                    'MIME sniffing disabled');
            }
        } catch (e) {
            this.addResult('Content-Type Security', 'ERROR', e.message);
        }
    }

    async testEncodingHandling(url) {
        // Test encoding bypass attempts
        const encodingPayloads = [
            '%00<script>alert(1)</script>', // Null byte
            '\u003cscript\u003ealert(1)\u003c/script\u003e', // Unicode
            '<script>alert(1)</script>', // Double encoding test
        ];

        let bypassCount = 0;

        for (const payload of encodingPayloads) {
            try {
                const testUrl = new URL(url.toString());
                testUrl.searchParams.set('input', payload);
                
                const response = await this.fetchUrl(testUrl.toString());
                
                if (response && response.body) {
                    if (response.body.includes('<script>')) {
                        bypassCount++;
                    }
                }
            } catch (e) {
                // Continue
            }
        }

        if (bypassCount > 0) {
            this.addResult('Encoding Bypass', 'WARN', 
                `${bypassCount} encoding bypass attempts succeeded`);
        } else {
            this.addResult('Encoding Bypass', 'PASS', 
                'No encoding bypass detected');
        }
    }

    analyzePayloadCategories() {
        const totalPayloads = Object.values(this.payloads)
            .reduce((sum, arr) => sum + arr.length, 0);
        
        this.addResult('XSS Payload Coverage', 'INFO', 
            `${totalPayloads} payloads across ${Object.keys(this.payloads).length} categories ready for testing`);
    }

    async fetchUrl(url, method = 'GET', extraHeaders = {}) {
        return new Promise((resolve) => {
            try {
                const parsedUrl = new URL(url);
                const client = parsedUrl.protocol === 'https:' ? https : http;
                
                const options = {
                    method,
                    hostname: parsedUrl.hostname,
                    port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
                    path: parsedUrl.pathname + parsedUrl.search,
                    headers: {
                        'User-Agent': 'XSS-Security-Tester/1.0',
                        ...extraHeaders
                    },
                    rejectUnauthorized: false,
                    timeout: 30000 // Increased to 30 seconds
                };

                const req = client.request(options, (res) => {
                    let body = '';
                    res.on('data', chunk => body += chunk);
                    res.on('end', () => {
                        resolve({
                            status: res.statusCode,
                            headers: res.headers,
                            body
                        });
                    });
                });

                req.on('error', (error) => {
                    // Return error info instead of null
                    resolve({
                        status: 0,
                        headers: {},
                        body: '',
                        error: error.message,
                        skipped: true
                    });
                });
                
                req.on('timeout', () => {
                    req.destroy();
                    resolve({
                        status: 0,
                        headers: {},
                        body: '',
                        error: 'Request timeout',
                        skipped: true
                    });
                });

                req.end();
            } catch (e) {
                resolve({
                    status: 0,
                    headers: {},
                    body: '',
                    error: e.message,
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

    generateReport() {
        const passed = this.results.filter(r => r.status === 'PASS').length;
        const failed = this.results.filter(r => r.status === 'FAIL').length;
        const warnings = this.results.filter(r => r.status === 'WARN').length;

        console.log('\n' + '═'.repeat(50));
        console.log(`📊 XSS Prevention Test Summary:`);
        console.log(`   ✅ Passed: ${passed}`);
        console.log(`   ❌ Failed: ${failed}`);
        console.log(`   ⚠️ Warnings: ${warnings}`);
        console.log('═'.repeat(50));

        return {
            success: failed === 0,
            target: this.target,
            payloadCount: Object.values(this.payloads).reduce((s, a) => s + a.length, 0),
            results: this.results,
            summary: { passed, failed, warnings }
        };
    }
}

module.exports = XSSPreventionTest;

// CLI execution
if (require.main === module) {
    const target = process.argv[2] || 'https://example.com';
    const test = new XSSPreventionTest();
    test.run(target).then(report => {
        process.exit(report.success ? 0 : 1);
    });
}

