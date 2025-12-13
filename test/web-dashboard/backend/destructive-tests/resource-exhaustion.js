/**
 * Resource Exhaustion Test
 * 
 * ⚠️  WARNING: DESTRUCTIVE TEST ⚠️
 * 
 * This test attempts to exhaust various system resources:
 * - Memory
 * - CPU
 * - File descriptors
 * - Network connections
 * - Disk space
 * 
 * ONLY RUN ON TEST/STAGING ENVIRONMENTS
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Configuration
const TARGET_URL = process.argv[2] || process.env.FRONTEND_URL || 'http://localhost:5502';
const REPORT_DIR = path.join(__dirname, '../reports/comprehensive-scan');
const TIMESTAMP = new Date().toISOString().replace(/[:.]/g, '-');

// Ensure report directory exists
if (!fs.existsSync(REPORT_DIR)) {
    fs.mkdirSync(REPORT_DIR, { recursive: true });
}

// Test results
const results = {
    timestamp: new Date().toISOString(),
    targetUrl: TARGET_URL,
    tests: [],
    summary: {
        total: 0,
        passed: 0,
        failed: 0,
        warnings: 0
    }
};

// Helper function to add test result
function addResult(testName, status, details, severity = 'medium') {
    const result = {
        name: testName,
        status,
        details,
        severity,
        timestamp: new Date().toISOString()
    };
    
    results.tests.push(result);
    results.summary.total++;
    
    if (status === 'passed') {
        results.summary.passed++;
    } else if (status === 'failed') {
        results.summary.failed++;
    } else if (status === 'warning') {
        results.summary.warnings++;
    }
    
    console.log(`[${status.toUpperCase()}] ${testName}`);
    if (details) {
        console.log(`  ${details}`);
    }
}

// Sleep helper
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Test 1: Memory Leak Test
 * Continuously allocate memory without releasing
 */
async function testMemoryLeak() {
    console.log('\n🧪 Test 1: Memory Leak Test');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const startMemory = process.memoryUsage().heapUsed / 1024 / 1024;
    const leakedArrays = [];
    const iterations = 100;
    
    try {
        for (let i = 0; i < iterations; i++) {
            // Make requests that might cause memory leaks
            const response = await axios.get(TARGET_URL, {
                timeout: 5000,
                maxRedirects: 0
            }).catch(e => ({ data: null }));
            
            // Intentionally leak memory
            leakedArrays.push(new Array(1000000).fill('x'));
            
            if (i % 10 === 0) {
                const currentMemory = process.memoryUsage().heapUsed / 1024 / 1024;
                console.log(`  Iteration ${i}/${iterations}: Memory ${currentMemory.toFixed(2)} MB`);
            }
        }
        
        const endMemory = process.memoryUsage().heapUsed / 1024 / 1024;
        const memoryIncrease = endMemory - startMemory;
        
        addResult(
            'Memory Leak Test',
            'passed',
            `Memory increased by ${memoryIncrease.toFixed(2)} MB (${startMemory.toFixed(2)} → ${endMemory.toFixed(2)} MB)`,
            'high'
        );
        
        // Clean up
        leakedArrays.length = 0;
        
    } catch (error) {
        addResult('Memory Leak Test', 'failed', error.message, 'high');
    }
}

/**
 * Test 2: Connection Pool Exhaustion
 * Open many connections simultaneously
 */
async function testConnectionPoolExhaustion() {
    console.log('\n🧪 Test 2: Connection Pool Exhaustion');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const maxConnections = 1000;
    const promises = [];
    
    try {
        console.log(`  Opening ${maxConnections} simultaneous connections...`);
        
        for (let i = 0; i < maxConnections; i++) {
            const promise = axios.get(TARGET_URL, {
                timeout: 30000,
                httpAgent: new (require('http').Agent)({ keepAlive: true })
            }).catch(e => ({ error: e.message }));
            
            promises.push(promise);
            
            if (i % 100 === 0 && i > 0) {
                console.log(`  Opened ${i} connections...`);
            }
        }
        
        console.log(`  Waiting for all connections to complete...`);
        const responses = await Promise.all(promises);
        
        const successful = responses.filter(r => !r.error).length;
        const failed = responses.filter(r => r.error).length;
        
        addResult(
            'Connection Pool Exhaustion',
            failed > maxConnections * 0.5 ? 'warning' : 'passed',
            `${successful} successful, ${failed} failed out of ${maxConnections} connections`,
            'high'
        );
        
    } catch (error) {
        addResult('Connection Pool Exhaustion', 'failed', error.message, 'high');
    }
}

/**
 * Test 3: File Descriptor Exhaustion
 * Open many files simultaneously
 */
async function testFileDescriptorExhaustion() {
    console.log('\n🧪 Test 3: File Descriptor Exhaustion');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const tempDir = path.join(os.tmpdir(), `fd-test-${Date.now()}`);
    fs.mkdirSync(tempDir, { recursive: true });
    
    const fileHandles = [];
    let filesOpened = 0;
    
    try {
        console.log(`  Opening files until limit is reached...`);
        
        // Try to open many files
        for (let i = 0; i < 10000; i++) {
            try {
                const filePath = path.join(tempDir, `test-${i}.txt`);
                const fd = fs.openSync(filePath, 'w');
                fileHandles.push(fd);
                filesOpened++;
                
                if (i % 100 === 0 && i > 0) {
                    console.log(`  Opened ${i} file descriptors...`);
                }
            } catch (error) {
                if (error.code === 'EMFILE' || error.code === 'ENFILE') {
                    console.log(`  Reached file descriptor limit at ${filesOpened} files`);
                    break;
                }
                throw error;
            }
        }
        
        addResult(
            'File Descriptor Exhaustion',
            'passed',
            `Successfully opened ${filesOpened} file descriptors before hitting limit`,
            'medium'
        );
        
    } catch (error) {
        addResult('File Descriptor Exhaustion', 'failed', error.message, 'medium');
    } finally {
        // Clean up
        fileHandles.forEach(fd => {
            try {
                fs.closeSync(fd);
            } catch (e) {
                // Ignore
            }
        });
        
        try {
            fs.rmSync(tempDir, { recursive: true, force: true });
        } catch (e) {
            // Ignore
        }
    }
}

/**
 * Test 4: Disk Space Filling Test
 * Write large files to fill up disk space
 */
async function testDiskSpaceFilling() {
    console.log('\n🧪 Test 4: Disk Space Filling Test');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const tempDir = path.join(os.tmpdir(), `disk-test-${Date.now()}`);
    fs.mkdirSync(tempDir, { recursive: true });
    
    try {
        const diskInfo = require('child_process')
            .execSync(`df -h ${tempDir}`)
            .toString();
        
        console.log('  Current disk usage:');
        console.log(diskInfo.split('\n').slice(0, 2).join('\n'));
        
        // Write 1GB file
        const filePath = path.join(tempDir, 'large-file.bin');
        const chunkSize = 1024 * 1024; // 1MB chunks
        const totalChunks = 1024; // 1GB total
        const chunk = Buffer.alloc(chunkSize, 'x');
        
        console.log(`  Writing ${totalChunks}MB file...`);
        
        const writeStream = fs.createWriteStream(filePath);
        
        for (let i = 0; i < totalChunks; i++) {
            writeStream.write(chunk);
            
            if (i % 100 === 0 && i > 0) {
                console.log(`  Written ${i}MB...`);
            }
        }
        
        writeStream.end();
        
        await new Promise((resolve, reject) => {
            writeStream.on('finish', resolve);
            writeStream.on('error', reject);
        });
        
        const stats = fs.statSync(filePath);
        const fileSizeMB = stats.size / 1024 / 1024;
        
        addResult(
            'Disk Space Filling Test',
            'passed',
            `Successfully wrote ${fileSizeMB.toFixed(2)}MB file`,
            'medium'
        );
        
    } catch (error) {
        addResult('Disk Space Filling Test', 'failed', error.message, 'medium');
    } finally {
        // Clean up
        try {
            fs.rmSync(tempDir, { recursive: true, force: true });
        } catch (e) {
            console.log(`  Warning: Failed to clean up temp directory: ${e.message}`);
        }
    }
}

/**
 * Test 5: CPU Intensive Operations
 * Run CPU-intensive calculations
 */
async function testCPUIntensive() {
    console.log('\n🧪 Test 5: CPU Intensive Operations');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    try {
        const startTime = Date.now();
        const duration = 10000; // 10 seconds
        let iterations = 0;
        
        console.log(`  Running CPU-intensive calculations for ${duration/1000} seconds...`);
        
        while (Date.now() - startTime < duration) {
            // CPU-intensive operation
            let result = 0;
            for (let i = 0; i < 1000000; i++) {
                result += Math.sqrt(i) * Math.sin(i) * Math.cos(i);
            }
            iterations++;
            
            if (iterations % 10 === 0) {
                const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
                console.log(`  ${elapsed}s elapsed, ${iterations} iterations completed`);
            }
        }
        
        const totalTime = Date.now() - startTime;
        
        addResult(
            'CPU Intensive Operations',
            'passed',
            `Completed ${iterations} iterations in ${totalTime}ms`,
            'medium'
        );
        
    } catch (error) {
        addResult('CPU Intensive Operations', 'failed', error.message, 'medium');
    }
}

/**
 * Test 6: Rapid Request Burst
 * Send many requests in very short time
 */
async function testRapidRequestBurst() {
    console.log('\n🧪 Test 6: Rapid Request Burst');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const burstSize = 500;
    const burstDuration = 1000; // 1 second
    
    try {
        console.log(`  Sending ${burstSize} requests in ${burstDuration}ms...`);
        
        const startTime = Date.now();
        const promises = [];
        
        for (let i = 0; i < burstSize; i++) {
            const promise = axios.get(TARGET_URL, {
                timeout: 5000
            }).catch(e => ({ error: e.message }));
            
            promises.push(promise);
        }
        
        const responses = await Promise.all(promises);
        const endTime = Date.now();
        const actualDuration = endTime - startTime;
        
        const successful = responses.filter(r => !r.error).length;
        const failed = responses.filter(r => r.error).length;
        
        addResult(
            'Rapid Request Burst',
            failed > burstSize * 0.5 ? 'warning' : 'passed',
            `${successful} successful, ${failed} failed in ${actualDuration}ms (${(burstSize / (actualDuration / 1000)).toFixed(2)} req/s)`,
            'high'
        );
        
    } catch (error) {
        addResult('Rapid Request Burst', 'failed', error.message, 'high');
    }
}

/**
 * Test 7: Large Payload Test
 * Send extremely large payloads
 */
async function testLargePayload() {
    console.log('\n🧪 Test 7: Large Payload Test');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const payloadSizes = [1, 10, 50, 100]; // MB
    
    try {
        for (const sizeMB of payloadSizes) {
            console.log(`  Testing ${sizeMB}MB payload...`);
            
            const payload = 'x'.repeat(sizeMB * 1024 * 1024);
            const startTime = Date.now();
            
            try {
                await axios.post(TARGET_URL, payload, {
                    timeout: 30000,
                    maxContentLength: Infinity,
                    maxBodyLength: Infinity
                });
                
                const duration = Date.now() - startTime;
                console.log(`    ✅ ${sizeMB}MB payload sent successfully in ${duration}ms`);
                
            } catch (error) {
                console.log(`    ⚠️  ${sizeMB}MB payload failed: ${error.message}`);
            }
        }
        
        addResult(
            'Large Payload Test',
            'passed',
            `Tested payloads up to ${Math.max(...payloadSizes)}MB`,
            'medium'
        );
        
    } catch (error) {
        addResult('Large Payload Test', 'failed', error.message, 'medium');
    }
}

/**
 * Test 8: Slowloris Attack Simulation
 * Keep connections open for long time
 */
async function testSlowloris() {
    console.log('\n🧪 Test 8: Slowloris Attack Simulation');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const http = require('http');
    const url = require('url');
    const parsedUrl = url.parse(TARGET_URL);
    
    const connections = [];
    const numConnections = 100;
    
    try {
        console.log(`  Opening ${numConnections} slow connections...`);
        
        for (let i = 0; i < numConnections; i++) {
            const req = http.request({
                hostname: parsedUrl.hostname,
                port: parsedUrl.port || 80,
                path: parsedUrl.path || '/',
                method: 'GET',
                headers: {
                    'Connection': 'keep-alive'
                }
            });
            
            connections.push(req);
            
            // Don't end the request, keep it hanging
            req.write('GET / HTTP/1.1\r\n');
            
            if (i % 10 === 0 && i > 0) {
                console.log(`  Opened ${i} connections...`);
            }
        }
        
        console.log(`  Keeping connections open for 10 seconds...`);
        await sleep(10000);
        
        // Send partial data periodically
        for (let i = 0; i < 5; i++) {
            connections.forEach(req => {
                try {
                    req.write(`X-Header-${i}: value\r\n`);
                } catch (e) {
                    // Connection might be closed
                }
            });
            await sleep(1000);
        }
        
        addResult(
            'Slowloris Attack Simulation',
            'passed',
            `Kept ${numConnections} connections open for extended period`,
            'high'
        );
        
    } catch (error) {
        addResult('Slowloris Attack Simulation', 'failed', error.message, 'high');
    } finally {
        // Clean up
        connections.forEach(req => {
            try {
                req.destroy();
            } catch (e) {
                // Ignore
            }
        });
    }
}

/**
 * Main test runner
 */
async function runAllTests() {
    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║                                                              ║');
    console.log('║          🔥 DESTRUCTIVE TESTS - STARTING 🔥                  ║');
    console.log('║                                                              ║');
    console.log('║  ⚠️  These tests may harm the system ⚠️                     ║');
    console.log('║                                                              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝');
    console.log('');
    
    const startTime = Date.now();
    
    // Run all tests
    await testMemoryLeak();
    await testConnectionPoolExhaustion();
    await testFileDescriptorExhaustion();
    await testDiskSpaceFilling();
    await testCPUIntensive();
    await testRapidRequestBurst();
    await testLargePayload();
    await testSlowloris();
    
    const endTime = Date.now();
    const totalDuration = ((endTime - startTime) / 1000).toFixed(2);
    
    // Generate report
    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║                    TEST SUMMARY                              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log(`Total Tests:    ${results.summary.total}`);
    console.log(`Passed:         ${results.summary.passed}`);
    console.log(`Failed:         ${results.summary.failed}`);
    console.log(`Warnings:       ${results.summary.warnings}`);
    console.log(`Duration:       ${totalDuration}s`);
    console.log('');
    
    // Save report
    const reportPath = path.join(REPORT_DIR, `destructive-tests-${TIMESTAMP}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
    console.log(`📊 Report saved: ${reportPath}`);
    
    // Generate HTML report
    const htmlReport = generateHTMLReport(results, totalDuration);
    const htmlPath = path.join(REPORT_DIR, `destructive-tests-${TIMESTAMP}.html`);
    fs.writeFileSync(htmlPath, htmlReport);
    console.log(`📊 HTML Report: ${htmlPath}`);
    
    console.log('');
    console.log('✅ Destructive tests complete');
    console.log('');
}

/**
 * Generate HTML report
 */
function generateHTMLReport(results, duration) {
    const passRate = ((results.summary.passed / results.summary.total) * 100).toFixed(1);
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Destructive Tests Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; border-radius: 8px 8px 0 0; }
        .header h1 { font-size: 32px; margin-bottom: 10px; }
        .header p { opacity: 0.9; }
        .warning-banner { background: #ff4444; color: white; padding: 20px; text-align: center; font-weight: bold; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; padding: 30px; }
        .summary-card { background: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea; }
        .summary-card h3 { color: #666; font-size: 14px; margin-bottom: 10px; }
        .summary-card .value { font-size: 32px; font-weight: bold; color: #333; }
        .tests { padding: 0 30px 30px; }
        .test-item { background: #f8f9fa; padding: 20px; margin-bottom: 15px; border-radius: 8px; border-left: 4px solid #ddd; }
        .test-item.passed { border-left-color: #28a745; }
        .test-item.failed { border-left-color: #dc3545; }
        .test-item.warning { border-left-color: #ffc107; }
        .test-item h3 { margin-bottom: 10px; display: flex; align-items: center; gap: 10px; }
        .badge { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: bold; }
        .badge.passed { background: #28a745; color: white; }
        .badge.failed { background: #dc3545; color: white; }
        .badge.warning { background: #ffc107; color: black; }
        .severity { padding: 4px 8px; border-radius: 4px; font-size: 11px; }
        .severity.high { background: #ff4444; color: white; }
        .severity.medium { background: #ff9800; color: white; }
        .severity.low { background: #4caf50; color: white; }
    </style>
</head>
<body>
    <div class="container">
        <div class="warning-banner">
            ⚠️ DESTRUCTIVE TESTS REPORT - HANDLE WITH CARE ⚠️
        </div>
        <div class="header">
            <h1>🔥 Destructive Tests Report</h1>
            <p>Target: ${results.targetUrl}</p>
            <p>Timestamp: ${results.timestamp}</p>
        </div>
        
        <div class="summary">
            <div class="summary-card">
                <h3>Total Tests</h3>
                <div class="value">${results.summary.total}</div>
            </div>
            <div class="summary-card">
                <h3>Passed</h3>
                <div class="value" style="color: #28a745;">${results.summary.passed}</div>
            </div>
            <div class="summary-card">
                <h3>Failed</h3>
                <div class="value" style="color: #dc3545;">${results.summary.failed}</div>
            </div>
            <div class="summary-card">
                <h3>Warnings</h3>
                <div class="value" style="color: #ffc107;">${results.summary.warnings}</div>
            </div>
            <div class="summary-card">
                <h3>Pass Rate</h3>
                <div class="value">${passRate}%</div>
            </div>
            <div class="summary-card">
                <h3>Duration</h3>
                <div class="value">${duration}s</div>
            </div>
        </div>
        
        <div class="tests">
            <h2 style="margin-bottom: 20px;">Test Results</h2>
            ${results.tests.map(test => `
                <div class="test-item ${test.status}">
                    <h3>
                        ${test.name}
                        <span class="badge ${test.status}">${test.status.toUpperCase()}</span>
                        <span class="severity ${test.severity}">${test.severity.toUpperCase()}</span>
                    </h3>
                    <p style="color: #666; margin-top: 10px;">${test.details}</p>
                    <p style="color: #999; font-size: 12px; margin-top: 10px;">${test.timestamp}</p>
                </div>
            `).join('')}
        </div>
    </div>
</body>
</html>`;
}

// Run tests
runAllTests().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});

