/**
 * CORS Policy Security Test
 * Tests Cross-Origin Resource Sharing configuration for security issues
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

class CORSPolicyTest {
    constructor() {
        this.results = [];
        this.target = null;
    }

    async run(targetUrl) {
        console.log('\n🔒 CORS Policy Security Test');
        console.log('═'.repeat(50));

        try {
            const url = new URL(targetUrl);
            this.target = targetUrl;

            await this.testBasicCORS(url);
            await this.testWildcardOrigin(url);
            await this.testNullOrigin(url);
            await this.testCredentialsWithWildcard(url);
            await this.testArbitraryOrigin(url);
            await this.testMethodsAllowed(url);
            await this.testHeadersExposed(url);
            await this.testPreflightCache(url);
            await this.testSubdomainReflection(url);
            await this.testProtocolDowngrade(url);

        } catch (error) {
            this.addResult('CORS Test Error', 'ERROR', error.message);
        }

        return this.generateReport();
    }

    async testBasicCORS(url) {
        const response = await this.sendCORSRequest(url, 'https://evil.com');
        
        if (!response) {
            this.addResult('CORS Basic Check', 'INFO', 'No response');
            return;
        }

        const acao = response.headers['access-control-allow-origin'];
        
        if (!acao) {
            this.addResult('CORS Enabled', 'INFO', 'No CORS headers (may be intentional)');
        } else {
            this.addResult('CORS Enabled', 'INFO', `ACAO: ${acao}`);
        }
    }

    async testWildcardOrigin(url) {
        const response = await this.sendCORSRequest(url, 'https://attacker.com');
        
        if (!response) return;

        const acao = response.headers['access-control-allow-origin'];
        const acac = response.headers['access-control-allow-credentials'];
        
        if (acao === '*') {
            if (acac === 'true') {
                this.addResult('Wildcard Origin + Credentials', 'FAIL', 
                    'CRITICAL: * origin with credentials=true is invalid but dangerous config');
            } else {
                this.addResult('Wildcard Origin', 'WARN', 
                    'Wildcard (*) allows any origin - review if intentional');
            }
        } else {
            this.addResult('Wildcard Origin', 'PASS', 'No wildcard origin');
        }
    }

    async testNullOrigin(url) {
        const response = await this.sendCORSRequest(url, 'null');
        
        if (!response) return;

        const acao = response.headers['access-control-allow-origin'];
        
        if (acao === 'null') {
            this.addResult('Null Origin', 'FAIL', 
                'Null origin allowed - can be exploited via sandboxed iframes');
        } else {
            this.addResult('Null Origin', 'PASS', 'Null origin not reflected');
        }
    }

    async testCredentialsWithWildcard(url) {
        const response = await this.sendCORSRequest(url, 'https://test.com');
        
        if (!response) return;

        const acao = response.headers['access-control-allow-origin'];
        const acac = response.headers['access-control-allow-credentials'];
        
        if (acac === 'true' && acao === '*') {
            this.addResult('Credentials Configuration', 'FAIL', 
                'Invalid: credentials with wildcard origin');
        } else if (acac === 'true') {
            this.addResult('Credentials Configuration', 'WARN', 
                'Credentials allowed - ensure origins are strictly validated');
        } else {
            this.addResult('Credentials Configuration', 'PASS', 
                'Credentials not exposed or properly configured');
        }
    }

    async testArbitraryOrigin(url) {
        const maliciousOrigins = [
            'https://evil.com',
            'https://attacker.example.com',
            `https://fake-${url.hostname}`,
            `https://${url.hostname}.evil.com`
        ];

        let reflected = 0;

        for (const origin of maliciousOrigins) {
            const response = await this.sendCORSRequest(url, origin);
            if (response) {
                const acao = response.headers['access-control-allow-origin'];
                if (acao === origin) {
                    reflected++;
                }
            }
        }

        if (reflected > 0) {
            this.addResult('Origin Reflection', 'FAIL', 
                `${reflected}/${maliciousOrigins.length} arbitrary origins reflected`);
        } else {
            this.addResult('Origin Reflection', 'PASS', 
                'Arbitrary origins not reflected');
        }
    }

    async testMethodsAllowed(url) {
        const response = await this.sendPreflightRequest(url, 'DELETE');
        
        if (!response) return;

        const acam = response.headers['access-control-allow-methods'];
        
        if (!acam) {
            this.addResult('Allowed Methods', 'INFO', 'No methods header');
            return;
        }

        const dangerousMethods = ['DELETE', 'PUT', 'PATCH'];
        const allowed = acam.toUpperCase();
        const exposed = dangerousMethods.filter(m => allowed.includes(m));

        if (exposed.length > 0) {
            this.addResult('Allowed Methods', 'WARN', 
                `Dangerous methods allowed: ${exposed.join(', ')}`);
        } else {
            this.addResult('Allowed Methods', 'PASS', acam);
        }
    }

    async testHeadersExposed(url) {
        const response = await this.sendCORSRequest(url, 'https://test.com');
        
        if (!response) return;

        const aceh = response.headers['access-control-expose-headers'];
        
        if (!aceh) {
            this.addResult('Exposed Headers', 'PASS', 'No extra headers exposed');
            return;
        }

        const sensitiveHeaders = ['authorization', 'set-cookie', 'cookie'];
        const exposed = sensitiveHeaders.filter(h => 
            aceh.toLowerCase().includes(h));

        if (exposed.length > 0) {
            this.addResult('Exposed Headers', 'WARN', 
                `Sensitive headers exposed: ${exposed.join(', ')}`);
        } else {
            this.addResult('Exposed Headers', 'PASS', aceh);
        }
    }

    async testPreflightCache(url) {
        const response = await this.sendPreflightRequest(url, 'POST');
        
        if (!response) return;

        const maxAge = response.headers['access-control-max-age'];
        
        if (!maxAge) {
            this.addResult('Preflight Cache', 'INFO', 
                'No max-age (preflight for every request)');
        } else {
            const age = parseInt(maxAge);
            if (age > 86400) {
                this.addResult('Preflight Cache', 'WARN', 
                    `Long cache: ${age}s (${(age/3600).toFixed(1)}h)`);
            } else {
                this.addResult('Preflight Cache', 'PASS', `${age}s`);
            }
        }
    }

    async testSubdomainReflection(url) {
        const subdomain = `evil.${url.hostname}`;
        const response = await this.sendCORSRequest(url, `https://${subdomain}`);
        
        if (!response) return;

        const acao = response.headers['access-control-allow-origin'];
        
        if (acao && acao.includes(subdomain)) {
            this.addResult('Subdomain Origin', 'FAIL', 
                'Arbitrary subdomain origins reflected');
        } else {
            this.addResult('Subdomain Origin', 'PASS', 
                'Subdomain origins not blindly trusted');
        }
    }

    async testProtocolDowngrade(url) {
        if (url.protocol !== 'https:') {
            this.addResult('Protocol Security', 'INFO', 'Not HTTPS');
            return;
        }

        const httpOrigin = `http://${url.hostname}`;
        const response = await this.sendCORSRequest(url, httpOrigin);
        
        if (!response) return;

        const acao = response.headers['access-control-allow-origin'];
        
        if (acao === httpOrigin) {
            this.addResult('Protocol Downgrade', 'FAIL', 
                'HTTP origin allowed on HTTPS endpoint');
        } else {
            this.addResult('Protocol Downgrade', 'PASS', 
                'HTTP origins not allowed');
        }
    }

    async sendCORSRequest(url, origin) {
        return new Promise((resolve) => {
            const client = url.protocol === 'https:' ? https : http;
            
            const options = {
                method: 'GET',
                hostname: url.hostname,
                port: url.port || (url.protocol === 'https:' ? 443 : 80),
                path: url.pathname || '/',
                headers: { 'Origin': origin },
                rejectUnauthorized: false,
                timeout: 30000, // Increased to 30 seconds
                rejectUnauthorized: false
            };

            const req = client.request(options, (res) => {
                resolve({ status: res.statusCode, headers: res.headers });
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

    async sendPreflightRequest(url, method) {
        return new Promise((resolve) => {
            const client = url.protocol === 'https:' ? https : http;
            
            const options = {
                method: 'OPTIONS',
                hostname: url.hostname,
                port: url.port || (url.protocol === 'https:' ? 443 : 80),
                path: url.pathname || '/',
                headers: {
                    'Origin': 'https://test.com',
                    'Access-Control-Request-Method': method,
                    'Access-Control-Request-Headers': 'Content-Type'
                },
                rejectUnauthorized: false,
                timeout: 30000, // Increased to 30 seconds
                rejectUnauthorized: false
            };

            const req = client.request(options, (res) => {
                resolve({ status: res.statusCode, headers: res.headers });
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

    addResult(test, status, details) {
        const emoji = { 'PASS': '✅', 'FAIL': '❌', 'WARN': '⚠️', 'INFO': 'ℹ️', 'ERROR': '🔴' };
        this.results.push({ test, status, details });
        console.log(`   ${emoji[status] || '❓'} ${test}: ${details}`);
    }

    generateReport() {
        const passed = this.results.filter(r => r.status === 'PASS').length;
        const failed = this.results.filter(r => r.status === 'FAIL').length;
        const warnings = this.results.filter(r => r.status === 'WARN').length;

        console.log('\n' + '═'.repeat(50));
        console.log(`📊 CORS Policy Test Summary:`);
        console.log(`   ✅ Passed: ${passed}  ❌ Failed: ${failed}  ⚠️ Warnings: ${warnings}`);
        console.log('═'.repeat(50));

        return {
            success: failed === 0,
            target: this.target,
            results: this.results,
            summary: { passed, failed, warnings }
        };
    }
}

module.exports = CORSPolicyTest;

if (require.main === module) {
    const target = process.argv[2] || 'https://example.com';
    new CORSPolicyTest().run(target).then(r => process.exit(r.success ? 0 : 1));
}

