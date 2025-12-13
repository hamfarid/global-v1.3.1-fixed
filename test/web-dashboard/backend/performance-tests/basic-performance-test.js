#!/usr/bin/env node

/**
 * Basic Performance Test
 * Tests response time and basic performance metrics
 */

const https = require('https');
const http = require('http');

const targetUrl = process.argv[2];

if (!targetUrl) {
    console.error('❌ Error: Target URL is required');
    console.error('Usage: node basic-performance-test.js <target-url>');
    process.exit(1);
}

console.log('⚡ Basic Performance Test');
console.log('='.repeat(50));
console.log(`Target: ${targetUrl}\n`);

const results = {
    testName: 'Basic Performance Test',
    targetUrl: targetUrl,
    timestamp: new Date().toISOString(),
    tests: [],
    metrics: {},
    passed: 0,
    failed: 0
};

function makeRequest(url) {
    return new Promise((resolve, reject) => {
        const startTime = Date.now();
        const urlObj = new URL(url);
        const protocol = urlObj.protocol === 'https:' ? https : http;
        
        const req = protocol.get(url, { 
            rejectUnauthorized: false,
            timeout: 30000
        }, (res) => {
            let data = '';
            let dataSize = 0;
            
            res.on('data', chunk => {
                data += chunk;
                dataSize += chunk.length;
            });
            
            res.on('end', () => {
                const endTime = Date.now();
                const responseTime = endTime - startTime;
                
                resolve({ 
                    headers: res.headers, 
                    statusCode: res.statusCode, 
                    data,
                    responseTime,
                    dataSize
                });
            });
        });
        
        req.on('error', (error) => {
            resolve({ 
                headers: {},
                statusCode: 0,
                data: '',
                responseTime: Date.now() - startTime,
                dataSize: 0,
                error: error.message,
                skipped: true
            });
        });
        
        req.on('timeout', () => {
            req.destroy();
            resolve({ 
                headers: {},
                statusCode: 0,
                data: '',
                responseTime: Date.now() - startTime,
                dataSize: 0,
                error: 'Request timeout',
                skipped: true
            });
        });
    });
}

async function runTests() {
    try {
        console.log('🔄 Making request...\n');
        const response = await makeRequest(targetUrl);
        
        results.metrics = {
            responseTime: response.responseTime,
            dataSize: response.dataSize,
            statusCode: response.statusCode
        };
        
        // Test 1: Response Time
        const test1 = {
            name: 'Response Time',
            status: response.responseTime < 2000 ? 'PASS' : 'FAIL',
            message: response.responseTime < 2000
                ? `✅ Response time: ${response.responseTime}ms (< 2000ms)`
                : `❌ Response time: ${response.responseTime}ms (>= 2000ms)`
        };
        results.tests.push(test1);
        if (test1.status === 'PASS') results.passed++; else results.failed++;
        
        // Test 2: Status Code
        const test2 = {
            name: 'HTTP Status Code',
            status: response.statusCode === 200 ? 'PASS' : 'FAIL',
            message: response.statusCode === 200
                ? `✅ Status code: ${response.statusCode}`
                : `❌ Status code: ${response.statusCode}`
        };
        results.tests.push(test2);
        if (test2.status === 'PASS') results.passed++; else results.failed++;
        
        // Test 3: Response Size
        const sizeMB = (response.dataSize / 1024 / 1024).toFixed(2);
        const test3 = {
            name: 'Response Size',
            status: response.dataSize < 5 * 1024 * 1024 ? 'PASS' : 'FAIL',
            message: response.dataSize < 5 * 1024 * 1024
                ? `✅ Response size: ${sizeMB}MB (< 5MB)`
                : `❌ Response size: ${sizeMB}MB (>= 5MB)`
        };
        results.tests.push(test3);
        if (test3.status === 'PASS') results.passed++; else results.failed++;
        
        // Test 4: Compression
        const contentEncoding = response.headers['content-encoding'];
        const test4 = {
            name: 'Compression',
            status: contentEncoding ? 'PASS' : 'WARN',
            message: contentEncoding
                ? `✅ Compression enabled: ${contentEncoding}`
                : `⚠️  No compression detected`
        };
        results.tests.push(test4);
        if (test4.status === 'PASS') results.passed++;
        
        // Print results
        console.log('📊 Test Results:');
        console.log('='.repeat(50));
        results.tests.forEach(test => {
            console.log(test.message);
        });
        
        console.log('\n📈 Metrics:');
        console.log(`⏱️  Response Time: ${response.responseTime}ms`);
        console.log(`📦 Data Size: ${sizeMB}MB`);
        console.log(`📡 Status Code: ${response.statusCode}`);
        
        console.log('\n📊 Summary:');
        console.log(`✅ Passed: ${results.passed}`);
        console.log(`❌ Failed: ${results.failed}`);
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

