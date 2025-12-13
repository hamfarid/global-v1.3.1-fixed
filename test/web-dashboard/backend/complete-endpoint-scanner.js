#!/usr/bin/env node

/**
 * Complete Endpoint Scanner & Tester
 * Scans server.js to find ALL endpoints and tests them
 */

const fs = require('fs');
const path = require('path');
const http = require('http');

const BACKEND_ROOT = __dirname;
const BASE_URL = 'http://localhost:1005';

class CompleteEndpointScanner {
    constructor() {
        this.endpoints = [];
        this.testResults = [];
    }

    // Extract all endpoints from server.js
    scanServerFile() {
        const serverPath = path.join(BACKEND_ROOT, 'server.js');
        const content = fs.readFileSync(serverPath, 'utf8');

        const patterns = [
            /app\.(get|post|put|delete|patch)\s*\(\s*['"`]([^'"`]+)['"`]/gi,
            /router\.(get|post|put|delete|patch)\s*\(\s*['"`]([^'"`]+)['"`]/gi
        ];

        for (const pattern of patterns) {
            let match;
            while ((match = pattern.exec(content)) !== null) {
                this.endpoints.push({
                    method: match[1].toUpperCase(),
                    path: match[2],
                    tested: false
                });
            }
        }

        // Remove duplicates
        const unique = new Map();
        for (const ep of this.endpoints) {
            const key = `${ep.method}:${ep.path}`;
            if (!unique.has(key)) {
                unique.set(key, ep);
            }
        }
        this.endpoints = [...unique.values()];

        return this.endpoints;
    }

    // Scan route files
    scanRouteFiles() {
        const routesDir = path.join(BACKEND_ROOT, 'routes');
        if (!fs.existsSync(routesDir)) return;

        const files = fs.readdirSync(routesDir).filter(f => f.endsWith('.js'));
        
        for (const file of files) {
            const content = fs.readFileSync(path.join(routesDir, file), 'utf8');
            const pattern = /router\.(get|post|put|delete|patch)\s*\(\s*['"`]([^'"`]+)['"`]/gi;
            
            let match;
            while ((match = pattern.exec(content)) !== null) {
                // Determine base path from filename
                const basePath = file.replace('.js', '').replace('-', '/');
                this.endpoints.push({
                    method: match[1].toUpperCase(),
                    path: `/api/${basePath}${match[2]}`,
                    tested: false,
                    source: file
                });
            }
        }
    }

    async request(method, path, body = null) {
        return new Promise((resolve, reject) => {
            const url = new URL(path, BASE_URL);
            const options = {
                hostname: url.hostname,
                port: url.port,
                path: url.pathname + url.search,
                method: method,
                headers: { 'Content-Type': 'application/json' },
                timeout: 5000
            };

            const req = http.request(options, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    resolve({ status: res.statusCode, body: data });
                });
            });

            req.on('error', (e) => resolve({ status: 0, error: e.message }));
            req.on('timeout', () => { req.destroy(); resolve({ status: 0, error: 'Timeout' }); });
            
            if (body) req.write(JSON.stringify(body));
            req.end();
        });
    }

    async testEndpoint(endpoint) {
        const { method, path } = endpoint;
        
        // Skip endpoints with parameters for simple GET test
        const testPath = path.replace(/:[^/]+/g, 'test123');
        
        let body = null;
        if (method === 'POST') {
            // Add common test bodies
            if (path.includes('vpn')) {
                body = { vpnType: 'test' };
            } else if (path.includes('report')) {
                body = { runId: 'test', testResults: [] };
            } else if (path.includes('test')) {
                body = { targetUrl: 'http://example.com' };
            } else if (path.includes('analysis')) {
                body = { targetUrl: 'http://example.com' };
            } else if (path.includes('comparison')) {
                body = { testId: 'test', targetUrl: 'http://example.com', result: {} };
            } else {
                body = {};
            }
        }

        try {
            const result = await this.request(method, testPath, body);
            return {
                ...endpoint,
                tested: true,
                status: result.status,
                success: result.status >= 200 && result.status < 500,
                error: result.error
            };
        } catch (e) {
            return {
                ...endpoint,
                tested: true,
                status: 0,
                success: false,
                error: e.message
            };
        }
    }

    async testAllEndpoints() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║         COMPLETE ENDPOINT SCANNER & TESTER                   ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        // Scan for endpoints
        this.scanServerFile();
        this.scanRouteFiles();

        console.log(`📡 Found ${this.endpoints.length} endpoints to test\n`);

        // Group by method
        const byMethod = { GET: [], POST: [], PUT: [], DELETE: [], PATCH: [] };
        for (const ep of this.endpoints) {
            if (byMethod[ep.method]) {
                byMethod[ep.method].push(ep);
            }
        }

        // Test GET endpoints
        console.log('🔵 GET Endpoints:');
        for (const ep of byMethod.GET) {
            const result = await this.testEndpoint(ep);
            this.testResults.push(result);
            const icon = result.success ? '✅' : '❌';
            console.log(`   ${icon} ${ep.path} → ${result.status || result.error}`);
        }

        // Test POST endpoints
        console.log('\n🟢 POST Endpoints:');
        for (const ep of byMethod.POST) {
            const result = await this.testEndpoint(ep);
            this.testResults.push(result);
            const icon = result.success ? '✅' : '❌';
            console.log(`   ${icon} ${ep.path} → ${result.status || result.error}`);
        }

        // Test DELETE endpoints
        if (byMethod.DELETE.length > 0) {
            console.log('\n🔴 DELETE Endpoints:');
            for (const ep of byMethod.DELETE) {
                const result = await this.testEndpoint(ep);
                this.testResults.push(result);
                const icon = result.success ? '✅' : '❌';
                console.log(`   ${icon} ${ep.path} → ${result.status || result.error}`);
            }
        }

        // Summary
        const passed = this.testResults.filter(r => r.success).length;
        const failed = this.testResults.filter(r => !r.success).length;
        const total = this.testResults.length;

        console.log('\n' + '═'.repeat(60));
        console.log('                      ENDPOINT TEST SUMMARY');
        console.log('═'.repeat(60));
        console.log(`\n   📊 Total Endpoints: ${total}`);
        console.log(`   ✅ Passed: ${passed} (${Math.round(passed/total*100)}%)`);
        console.log(`   ❌ Failed: ${failed}`);

        if (failed > 0) {
            console.log('\n   🔴 Failed Endpoints:');
            for (const r of this.testResults.filter(r => !r.success)) {
                console.log(`      - ${r.method} ${r.path}: ${r.error || r.status}`);
            }
        }

        const passRate = Math.round(passed/total*100);
        if (passRate >= 90) {
            console.log('\n   🏆 STATUS: EXCELLENT');
        } else if (passRate >= 70) {
            console.log('\n   🟧 STATUS: GOOD');
        } else {
            console.log('\n   🔴 STATUS: NEEDS WORK');
        }

        console.log('═'.repeat(60) + '\n');

        return { passed, failed, total, results: this.testResults };
    }
}

new CompleteEndpointScanner().testAllEndpoints().catch(console.error);

