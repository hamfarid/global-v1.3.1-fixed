#!/usr/bin/env node

/**
 * Full API Endpoint Tester
 * Tests ALL API endpoints and identifies any issues
 */

const http = require('http');

const BASE_URL = 'http://localhost:1005';

const endpoints = [
    // Health
    { method: 'GET', path: '/health', name: 'Health Check' },
    { method: 'GET', path: '/api/health', name: 'API Health' },
    
    // Tests
    { method: 'GET', path: '/api/tests', name: 'List Tests' },
    { method: 'GET', path: '/api/test-runs', name: 'List Test Runs' },
    
    // Reports
    { method: 'GET', path: '/api/reports', name: 'List Reports' },
    { method: 'GET', path: '/api/stats', name: 'Get Stats' },
    
    // Monitoring
    { method: 'GET', path: '/api/monitoring/logs', name: 'Monitoring Logs' },
    { method: 'GET', path: '/api/monitoring/stats', name: 'Monitoring Stats' },
    { method: 'GET', path: '/api/monitoring/metrics', name: 'Monitoring Metrics' },
    
    // VPN
    { method: 'GET', path: '/api/vpn/status', name: 'VPN Status' },
    
    // Comparison
    { method: 'GET', path: '/api/comparison/all', name: 'All Comparisons' },
    
    // Analysis
    { method: 'GET', path: '/api/analysis/reports', name: 'Analysis Reports' },
    
    // Errors
    { method: 'GET', path: '/api/errors/stats', name: 'Error Stats' },
    { method: 'GET', path: '/api/errors/recent', name: 'Recent Errors' },
    
    // 404 Test
    { method: 'GET', path: '/api/nonexistent', name: '404 Handler', expect404: true }
];

const postEndpoints = [
    { method: 'POST', path: '/api/vpn/disconnect', name: 'VPN Disconnect', body: {} },
    { method: 'POST', path: '/api/reports', name: 'Save Report', body: { runId: 'test', testResults: [] }, expectError: true }
];

async function request(method, path, body = null) {
    return new Promise((resolve, reject) => {
        const url = new URL(path, BASE_URL);
        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname,
            method: method,
            headers: { 'Content-Type': 'application/json' },
            timeout: 10000
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, body: JSON.parse(data) });
                } catch {
                    resolve({ status: res.statusCode, body: data });
                }
            });
        });

        req.on('error', reject);
        req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
        
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

async function runTests() {
    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║            FULL API ENDPOINT TESTER                          ║');
    console.log('╚══════════════════════════════════════════════════════════════╝\n');

    let passed = 0, failed = 0, warnings = 0;
    const issues = [];

    // Test GET endpoints
    console.log('📡 Testing GET Endpoints:\n');
    
    for (const ep of endpoints) {
        try {
            const res = await request(ep.method, ep.path);
            
            if (ep.expect404) {
                if (res.status === 404) {
                    console.log(`   ✅ ${ep.name}: 404 handler works`);
                    passed++;
                } else {
                    console.log(`   ⚠️ ${ep.name}: Expected 404, got ${res.status}`);
                    warnings++;
                }
            } else if (res.status === 200) {
                const hasSuccess = res.body && res.body.success !== undefined;
                console.log(`   ✅ ${ep.name}: ${res.status} ${hasSuccess ? '(success: ' + res.body.success + ')' : ''}`);
                passed++;
            } else {
                console.log(`   ⚠️ ${ep.name}: ${res.status}`);
                warnings++;
            }
        } catch (e) {
            console.log(`   ❌ ${ep.name}: ${e.message}`);
            failed++;
            issues.push({ endpoint: ep.path, error: e.message });
        }
    }

    // Test POST endpoints
    console.log('\n📤 Testing POST Endpoints:\n');
    
    for (const ep of postEndpoints) {
        try {
            const res = await request(ep.method, ep.path, ep.body);
            
            if (res.status === 200 || res.status === 201) {
                console.log(`   ✅ ${ep.name}: ${res.status}`);
                passed++;
            } else if (ep.expectError && res.status >= 400) {
                console.log(`   ✅ ${ep.name}: Properly returns ${res.status}`);
                passed++;
            } else {
                console.log(`   ⚠️ ${ep.name}: ${res.status}`);
                warnings++;
            }
        } catch (e) {
            console.log(`   ❌ ${ep.name}: ${e.message}`);
            failed++;
            issues.push({ endpoint: ep.path, error: e.message });
        }
    }

    // Summary
    console.log('\n' + '═'.repeat(60));
    console.log('                      TEST SUMMARY');
    console.log('═'.repeat(60) + '\n');
    
    const total = passed + failed + warnings;
    const passRate = Math.round((passed / total) * 100);
    
    console.log(`   📊 Total Tests: ${total}`);
    console.log(`   ✅ Passed: ${passed} (${passRate}%)`);
    console.log(`   ❌ Failed: ${failed}`);
    console.log(`   ⚠️  Warnings: ${warnings}`);

    if (issues.length > 0) {
        console.log('\n   🔴 Issues Found:');
        for (const issue of issues) {
            console.log(`      - ${issue.endpoint}: ${issue.error}`);
        }
    }

    if (passRate >= 90) {
        console.log('\n   🏆 Status: EXCELLENT\n');
    } else if (passRate >= 70) {
        console.log('\n   🟧 Status: GOOD\n');
    } else {
        console.log('\n   🔴 Status: NEEDS ATTENTION\n');
    }

    return { passed, failed, warnings, issues };
}

runTests().catch(console.error);

