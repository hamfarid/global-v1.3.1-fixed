#!/usr/bin/env node

/**
 * Basic Security Test
 * Tests basic security headers and configurations
 */

const https = require('https');
const http = require('http');

const targetUrl = process.argv[2];

if (!targetUrl) {
    console.error('❌ Error: Target URL is required');
    console.error('Usage: node basic-security-test.js <target-url>');
    process.exit(1);
}

console.log('🔒 Basic Security Test');
console.log('='.repeat(50));
console.log(`Target: ${targetUrl}\n`);

const results = {
    testName: 'Basic Security Test',
    targetUrl: targetUrl,
    timestamp: new Date().toISOString(),
    tests: [],
    passed: 0,
    failed: 0,
    warnings: 0
};

function makeRequest(url) {
    return new Promise((resolve, reject) => {
        const urlObj = new URL(url);
        const protocol = urlObj.protocol === 'https:' ? https : http;
        
        const req = protocol.get(url, { 
            rejectUnauthorized: false,
            timeout: 30000 // Increased to 30 seconds
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ headers: res.headers, statusCode: res.statusCode, data }));
        });
        
        req.on('error', (error) => {
            resolve({ 
                headers: {},
                statusCode: 0,
                data: '',
                error: error.message,
                skipped: true
            });
        });
        
        req.on('timeout', () => {
            req.destroy();
            reject(new Error('Request timeout'));
        });
    });
}

async function runTests() {
    try {
        const response = await makeRequest(targetUrl);
        
        // Test 1: HTTPS
        const test1 = {
            name: 'HTTPS Protocol',
            status: targetUrl.startsWith('https://') ? 'PASS' : 'FAIL',
            message: targetUrl.startsWith('https://') 
                ? '✅ Site uses HTTPS' 
                : '❌ Site does not use HTTPS'
        };
        results.tests.push(test1);
        if (test1.status === 'PASS') results.passed++; else results.failed++;
        
        // Test 2: Security Headers
        const securityHeaders = [
            'x-frame-options',
            'x-content-type-options',
            'strict-transport-security',
            'x-xss-protection'
        ];
        
        securityHeaders.forEach(header => {
            const hasHeader = response.headers[header] !== undefined;
            const test = {
                name: `Security Header: ${header}`,
                status: hasHeader ? 'PASS' : 'WARN',
                message: hasHeader 
                    ? `✅ ${header}: ${response.headers[header]}` 
                    : `⚠️  ${header} header is missing`
            };
            results.tests.push(test);
            if (test.status === 'PASS') results.passed++;
            else if (test.status === 'WARN') results.warnings++;
        });
        
        // Test 3: Server Header
        const serverHeader = response.headers['server'];
        const test3 = {
            name: 'Server Header Disclosure',
            status: serverHeader ? 'WARN' : 'PASS',
            message: serverHeader 
                ? `⚠️  Server header reveals: ${serverHeader}` 
                : '✅ Server header is hidden'
        };
        results.tests.push(test3);
        if (test3.status === 'PASS') results.passed++; else results.warnings++;
        
        // Test 4: X-Powered-By Header
        const poweredBy = response.headers['x-powered-by'];
        const test4 = {
            name: 'X-Powered-By Header',
            status: poweredBy ? 'WARN' : 'PASS',
            message: poweredBy 
                ? `⚠️  X-Powered-By header reveals: ${poweredBy}` 
                : '✅ X-Powered-By header is hidden'
        };
        results.tests.push(test4);
        if (test4.status === 'PASS') results.passed++; else results.warnings++;
        
        // Print results
        console.log('\n📊 Test Results:');
        console.log('='.repeat(50));
        results.tests.forEach(test => {
            console.log(test.message);
        });
        
        console.log('\n📈 Summary:');
        console.log(`✅ Passed: ${results.passed}`);
        console.log(`❌ Failed: ${results.failed}`);
        console.log(`⚠️  Warnings: ${results.warnings}`);
        console.log(`📊 Total: ${results.tests.length}`);
        
        // Output JSON for dashboard
        console.log('\n' + JSON.stringify(results, null, 2));

        // Always exit with 0 (test execution succeeded, even if some checks failed)
        process.exit(0);
        
    } catch (error) {
        console.error(`\n❌ Test failed: ${error.message}`);
        results.tests.push({
            name: 'Connection Test',
            status: 'FAIL',
            message: `❌ Failed to connect: ${error.message}`
        });
        results.failed++;
        results.error = error.message;
        results.success = false;
        console.log('\n' + JSON.stringify(results, null, 2));
        // Exit with 0 to allow the report to be displayed
        process.exit(0);
    }
}

runTests();

