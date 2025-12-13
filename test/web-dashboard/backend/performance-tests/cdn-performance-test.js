#!/usr/bin/env node

/**
 * CDN Performance Test
 * Tests: CDN caching, response times, cache headers
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

class CDNPerformanceTester {
    constructor(targetUrl) {
        this.targetUrl = targetUrl;
        this.results = {
            timestamp: new Date().toISOString(),
            target: targetUrl,
            tests: [],
            summary: { total: 0, passed: 0, failed: 0 },
            grade: '', score: 0
        };
    }

    async runAllTests() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║            🌐 CDN PERFORMANCE TEST 🌐                       ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');
        console.log(`Target: ${this.targetUrl}\n`);

        await this.testCacheHeaders();
        await this.testCDNPresence();
        await this.testResponseTime();
        
        this.calculateScore();
        this.generateReports();
    }

    async makeRequest(url) {
        return new Promise((resolve, reject) => {
            const urlObj = new URL(url);
            const protocol = urlObj.protocol === 'https:' ? https : http;
            const startTime = Date.now();
            
            const req = protocol.request({
                method: 'GET',
                hostname: urlObj.hostname,
                port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
                path: urlObj.pathname + urlObj.search,
                timeout: 30000, // Increased to 30 seconds
                rejectUnauthorized: false
            }, (res) => {
                const responseTime = Date.now() - startTime;
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => resolve({ 
                    statusCode: res.statusCode, 
                    headers: res.headers, 
                    body: data,
                    responseTime 
                }));
            });

            req.on('error', (error) => {
                resolve({ 
                    statusCode: 0,
                    headers: {},
                    body: '',
                    error: error.message,
                    skipped: true,
                    responseTime: Date.now() - startTime
                });
            });
            
            req.on('timeout', () => {
                req.destroy();
                resolve({ 
                    statusCode: 0,
                    headers: {},
                    body: '',
                    error: 'Request timeout',
                    skipped: true,
                    responseTime: Date.now() - startTime
                });
            });
            req.end();
        });
    }

    async testCacheHeaders() {
        console.log('🔍 Test 1: Cache Headers');
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cacheControl = response.headers['cache-control'];
            const etag = response.headers['etag'];
            
            if (cacheControl && etag) {
                this.addResult('Cache Headers', 'PASS', 
                    `Cache-Control and ETag present`, 'high');
            } else if (cacheControl || etag) {
                this.addResult('Cache Headers', 'WARNING', 
                    'Partial caching headers', 'medium');
            } else {
                this.addResult('Cache Headers', 'FAIL', 
                    'No caching headers found', 'high');
            }
        } catch (error) {
            this.addResult('Cache Headers', 'ERROR', error.message, 'medium');
        }
    }

    async testCDNPresence() {
        console.log('🔍 Test 2: CDN Detection');
        try {
            const response = await this.makeRequest(this.targetUrl);
            const cdnHeaders = [
                'cf-ray', 'x-amz-cf-id', 'x-cache', 'x-cdn', 
                'server', 'via', 'x-served-by'
            ];
            
            const detectedCDN = cdnHeaders.find(h => response.headers[h]);
            
            if (detectedCDN) {
                this.addResult('CDN Detection', 'PASS', 
                    `CDN detected: ${detectedCDN}`, 'medium');
            } else {
                this.addResult('CDN Detection', 'INFO', 
                    'No CDN headers detected', 'low');
            }
        } catch (error) {
            this.addResult('CDN Detection', 'ERROR', error.message, 'low');
        }
    }

    async testResponseTime() {
        console.log('🔍 Test 3: Response Time');
        try {
            const times = [];
            for (let i = 0; i < 5; i++) {
                const response = await this.makeRequest(this.targetUrl);
                times.push(response.responseTime);
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
            
            const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
            
            if (avgTime < 200) {
                this.addResult('Response Time', 'PASS', 
                    `Excellent: ${avgTime.toFixed(0)}ms avg`, 'high');
            } else if (avgTime < 500) {
                this.addResult('Response Time', 'PASS', 
                    `Good: ${avgTime.toFixed(0)}ms avg`, 'medium');
            } else {
                this.addResult('Response Time', 'WARNING', 
                    `Slow: ${avgTime.toFixed(0)}ms avg`, 'medium');
            }
        } catch (error) {
            this.addResult('Response Time', 'ERROR', error.message, 'medium');
        }
    }

    addResult(testName, status, message, severity) {
        this.results.tests.push({ test: testName, status, message, severity });
        this.results.summary.total++;
        if (status === 'PASS') this.results.summary.passed++;
        else if (status === 'FAIL') this.results.summary.failed++;
        
        const icon = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : status === 'WARNING' ? '⚠️' : 'ℹ️';
        console.log(`  ${icon} ${testName}: ${message}`);
    }

    calculateScore() {
        const { passed, total } = this.results.summary;
        this.results.score = Math.round((passed / total) * 100);
        
        if (this.results.score >= 90) this.results.grade = 'A+';
        else if (this.results.score >= 80) this.results.grade = 'A';
        else if (this.results.score >= 70) this.results.grade = 'B';
        else this.results.grade = 'C';

        console.log(`\n  Score: ${this.results.score}/100 | Grade: ${this.results.grade}\n`);
    }

    generateReports() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const reportsDir = path.join(__dirname, '../reports/comprehensive-scan');
        if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir, { recursive: true });

        const jsonPath = path.join(reportsDir, `cdn-performance-${timestamp}.json`);
        fs.writeFileSync(jsonPath, JSON.stringify(this.results, null, 2));
        console.log(`  📄 Report: ${jsonPath}\n`);
    }
}

if (require.main === module) {
    const targetUrl = process.argv[2];
    if (!targetUrl) {
        console.error('Usage: node cdn-performance-test.js <target-url>');
        process.exit(1);
    }
    new CDNPerformanceTester(targetUrl).runAllTests().catch(console.error);
}

module.exports = CDNPerformanceTester;

