#!/usr/bin/env node

/**
 * API Rate Limiting Test
 * Tests: Rate limiting, throttling, burst protection, IP-based limits
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

class APIRateLimitTester {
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
        console.log('║            ⚡ API RATE LIMITING TEST ⚡                      ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');
        console.log(`Target: ${this.targetUrl}\n`);

        await this.testBasicRateLimit();
        await this.testRateLimitHeaders();
        await this.testBurstProtection();
        await this.testRetryAfterHeader();
        await this.testDifferentEndpoints();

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
            req.end();
        });
    }

    async testBasicRateLimit() {
        console.log('🔍 Test 1: Basic Rate Limiting (50 requests)');
        try {
            let blocked = false;
            let blockedAt = 0;
            
            for (let i = 1; i <= 50; i++) {
                const response = await this.makeRequest(this.targetUrl);
                
                if (response.statusCode === 429) {
                    blocked = true;
                    blockedAt = i;
                    break;
                }
                
                // Small delay to avoid overwhelming the server
                await new Promise(resolve => setTimeout(resolve, 50));
            }

            if (blocked) {
                this.addResult('Basic Rate Limit', 'PASS', 
                    `Rate limiting active - blocked at request ${blockedAt}`, 'high');
            } else {
                this.addResult('Basic Rate Limit', 'FAIL', 
                    'No rate limiting detected after 50 requests', 'critical');
            }
        } catch (error) {
            this.addResult('Basic Rate Limit', 'ERROR', error.message, 'medium');
        }
    }

    async testRateLimitHeaders() {
        console.log('🔍 Test 2: Rate Limit Headers');
        try {
            const response = await this.makeRequest(this.targetUrl);
            
            const rateLimitHeaders = {
                'x-ratelimit-limit': response.headers['x-ratelimit-limit'],
                'x-ratelimit-remaining': response.headers['x-ratelimit-remaining'],
                'x-ratelimit-reset': response.headers['x-ratelimit-reset'],
                'x-rate-limit-limit': response.headers['x-rate-limit-limit'],
                'ratelimit-limit': response.headers['ratelimit-limit']
            };

            const hasHeaders = Object.values(rateLimitHeaders).some(v => v !== undefined);

            if (hasHeaders) {
                const headersList = Object.entries(rateLimitHeaders)
                    .filter(([k, v]) => v !== undefined)
                    .map(([k, v]) => `${k}: ${v}`)
                    .join(', ');
                this.addResult('Rate Limit Headers', 'PASS', 
                    `Rate limit headers present: ${headersList}`, 'medium');
            } else {
                this.addResult('Rate Limit Headers', 'WARNING', 
                    'No rate limit headers found', 'low');
            }
        } catch (error) {
            this.addResult('Rate Limit Headers', 'ERROR', error.message, 'low');
        }
    }

    async testBurstProtection() {
        console.log('🔍 Test 3: Burst Protection (20 rapid requests)');
        try {
            const promises = [];
            for (let i = 0; i < 20; i++) {
                promises.push(this.makeRequest(this.targetUrl));
            }

            const responses = await Promise.allSettled(promises);
            const blocked = responses.some(r => 
                r.status === 'fulfilled' && r.value.statusCode === 429
            );

            if (blocked) {
                this.addResult('Burst Protection', 'PASS', 
                    'Burst protection active - rapid requests blocked', 'high');
            } else {
                this.addResult('Burst Protection', 'WARNING', 
                    'No burst protection detected', 'medium');
            }
        } catch (error) {
            this.addResult('Burst Protection', 'ERROR', error.message, 'medium');
        }
    }

    async testRetryAfterHeader() {
        console.log('🔍 Test 4: Retry-After Header');
        try {
            // Try to trigger rate limit
            for (let i = 0; i < 100; i++) {
                const response = await this.makeRequest(this.targetUrl);
                
                if (response.statusCode === 429) {
                    const retryAfter = response.headers['retry-after'];
                    
                    if (retryAfter) {
                        this.addResult('Retry-After Header', 'PASS', 
                            `Retry-After header present: ${retryAfter}`, 'medium');
                    } else {
                        this.addResult('Retry-After Header', 'WARNING', 
                            'Rate limited but no Retry-After header', 'low');
                    }
                    return;
                }
                
                await new Promise(resolve => setTimeout(resolve, 20));
            }

            this.addResult('Retry-After Header', 'INFO', 
                'Could not trigger rate limit to test header', 'low');
        } catch (error) {
            this.addResult('Retry-After Header', 'ERROR', error.message, 'low');
        }
    }

    async testDifferentEndpoints() {
        console.log('🔍 Test 5: Different Endpoint Rate Limits');
        try {
            const endpoints = ['/api', '/api/users', '/api/data', '/api/search'];
            let hasEndpointSpecificLimits = false;

            for (const endpoint of endpoints) {
                try {
                    const fullUrl = new URL(endpoint, this.targetUrl).href;
                    const response = await this.makeRequest(fullUrl);
                    
                    const limit = response.headers['x-ratelimit-limit'] || 
                                response.headers['x-rate-limit-limit'];
                    
                    if (limit) {
                        hasEndpointSpecificLimits = true;
                        break;
                    }
                } catch (error) {
                    // Endpoint might not exist
                }
            }

            if (hasEndpointSpecificLimits) {
                this.addResult('Endpoint Limits', 'PASS', 
                    'Endpoint-specific rate limits detected', 'medium');
            } else {
                this.addResult('Endpoint Limits', 'INFO', 
                    'No endpoint-specific limits detected', 'low');
            }
        } catch (error) {
            this.addResult('Endpoint Limits', 'ERROR', error.message, 'low');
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

        const jsonPath = path.join(reportsDir, `api-rate-limit-test-${timestamp}.json`);
        fs.writeFileSync(jsonPath, JSON.stringify(this.results, null, 2));
        console.log(`  📄 Report: ${jsonPath}\n`);
    }
}

if (require.main === module) {
    const targetUrl = process.argv[2];
    if (!targetUrl) {
        console.error('Usage: node api-rate-limit-test.js <target-url>');
        process.exit(1);
    }
    new APIRateLimitTester(targetUrl).runAllTests().catch(console.error);
}

module.exports = APIRateLimitTester;

