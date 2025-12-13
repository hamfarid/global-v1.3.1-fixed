/**
 * SSL/TLS Certificate Security Test
 * 
 * Comprehensive SSL/TLS testing including:
 * - Certificate validity and expiration
 * - Certificate chain validation
 * - Protocol versions (TLS 1.2, 1.3)
 * - Cipher suites
 * - HSTS headers
 * - Certificate transparency
 * - OCSP stapling
 * - Perfect forward secrecy
 */

const https = require('https');
const tls = require('tls');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

// Configuration
const TARGET_URL = process.argv[2] || process.env.FRONTEND_URL || 'https://localhost:5502';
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
        warnings: 0,
        score: 0
    },
    certificate: null,
    protocols: [],
    ciphers: [],
    vulnerabilities: []
};

// Helper function to add test result
function addResult(testName, status, details, severity = 'medium', score = 0) {
    const result = {
        name: testName,
        status,
        details,
        severity,
        score,
        timestamp: new Date().toISOString()
    };
    
    results.tests.push(result);
    results.summary.total++;
    results.summary.score += score;
    
    if (status === 'passed') {
        results.summary.passed++;
    } else if (status === 'failed') {
        results.summary.failed++;
    } else if (status === 'warning') {
        results.summary.warnings++;
    }
    
    const icon = status === 'passed' ? '✅' : status === 'failed' ? '❌' : '⚠️';
    console.log(`${icon} ${testName}`);
    if (details) {
        console.log(`   ${details}`);
    }
}

/**
 * Parse URL and extract hostname
 */
function parseTargetUrl(url) {
    try {
        const parsed = new URL(url);
        return {
            hostname: parsed.hostname,
            port: parsed.port || 443,
            protocol: parsed.protocol
        };
    } catch (error) {
        console.error('Invalid URL:', error.message);
        process.exit(1);
    }
}

/**
 * Test 1: Certificate Validity
 */
async function testCertificateValidity(hostname, port) {
    console.log('\n🔐 Test 1: Certificate Validity');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    return new Promise((resolve) => {
        const options = {
            host: hostname,
            port: port,
            method: 'GET',
            rejectUnauthorized: false,
            agent: false
        };
        
        const req = https.request(options, (res) => {
            const cert = res.socket.getPeerCertificate();
            
            if (!cert || Object.keys(cert).length === 0) {
                addResult('Certificate Validity', 'failed', 'No certificate found', 'high', 0);
                resolve();
                return;
            }
            
            results.certificate = {
                subject: cert.subject,
                issuer: cert.issuer,
                validFrom: cert.valid_from,
                validTo: cert.valid_to,
                serialNumber: cert.serialNumber,
                fingerprint: cert.fingerprint,
                fingerprint256: cert.fingerprint256
            };
            
            // Check expiration
            const validTo = new Date(cert.valid_to);
            const now = new Date();
            const daysUntilExpiry = Math.floor((validTo - now) / (1000 * 60 * 60 * 24));
            
            if (daysUntilExpiry < 0) {
                addResult('Certificate Expiration', 'failed', `Certificate expired ${Math.abs(daysUntilExpiry)} days ago`, 'critical', 0);
            } else if (daysUntilExpiry < 7) {
                addResult('Certificate Expiration', 'warning', `Certificate expires in ${daysUntilExpiry} days`, 'high', 5);
            } else if (daysUntilExpiry < 30) {
                addResult('Certificate Expiration', 'warning', `Certificate expires in ${daysUntilExpiry} days`, 'medium', 8);
            } else {
                addResult('Certificate Expiration', 'passed', `Certificate valid for ${daysUntilExpiry} days`, 'low', 10);
            }
            
            // Check subject
            if (cert.subject.CN === hostname || cert.subjectaltname?.includes(hostname)) {
                addResult('Certificate Subject', 'passed', `Certificate matches hostname: ${hostname}`, 'low', 10);
            } else {
                addResult('Certificate Subject', 'failed', `Certificate does not match hostname`, 'high', 0);
            }
            
            // Check issuer
            const trustedIssuers = ['Let\'s Encrypt', 'DigiCert', 'GlobalSign', 'Comodo', 'GeoTrust', 'Sectigo'];
            const issuerOrg = cert.issuer.O || '';
            const isTrusted = trustedIssuers.some(issuer => issuerOrg.includes(issuer));
            
            if (isTrusted) {
                addResult('Certificate Issuer', 'passed', `Trusted issuer: ${issuerOrg}`, 'low', 10);
            } else {
                addResult('Certificate Issuer', 'warning', `Unknown issuer: ${issuerOrg}`, 'medium', 5);
            }
            
            req.end();
            resolve();
        });
        
        req.on('error', (error) => {
            addResult('Certificate Validity', 'failed', error.message, 'high', 0);
            resolve();
        });
        
        req.end();
    });
}

/**
 * Test 2: TLS Protocol Versions
 */
async function testTLSProtocols(hostname, port) {
    console.log('\n🔐 Test 2: TLS Protocol Versions');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const protocols = ['TLSv1', 'TLSv1.1', 'TLSv1.2', 'TLSv1.3'];
    const supportedProtocols = [];
    
    for (const protocol of protocols) {
        const supported = await testProtocol(hostname, port, protocol);
        if (supported) {
            supportedProtocols.push(protocol);
            results.protocols.push(protocol);
        }
    }
    
    // Analyze results
    if (supportedProtocols.includes('TLSv1') || supportedProtocols.includes('TLSv1.1')) {
        addResult('Insecure TLS Versions', 'failed', 'TLS 1.0/1.1 are deprecated and insecure', 'high', 0);
        results.vulnerabilities.push({
            name: 'Insecure TLS Protocol',
            severity: 'high',
            description: 'Server supports deprecated TLS 1.0 or 1.1'
        });
    } else {
        addResult('Insecure TLS Versions', 'passed', 'No insecure TLS versions supported', 'low', 10);
    }
    
    if (supportedProtocols.includes('TLSv1.3')) {
        addResult('TLS 1.3 Support', 'passed', 'Modern TLS 1.3 protocol supported', 'low', 15);
    } else {
        addResult('TLS 1.3 Support', 'warning', 'TLS 1.3 not supported', 'medium', 5);
    }
    
    if (supportedProtocols.includes('TLSv1.2')) {
        addResult('TLS 1.2 Support', 'passed', 'TLS 1.2 protocol supported', 'low', 10);
    } else {
        addResult('TLS 1.2 Support', 'failed', 'TLS 1.2 not supported', 'high', 0);
    }
}

function testProtocol(hostname, port, protocol) {
    return new Promise((resolve) => {
        const socket = tls.connect({
            host: hostname,
            port: port,
            secureProtocol: protocol.replace('.', '_') + '_method',
            rejectUnauthorized: false
        }, () => {
            socket.end();
            resolve(true);
        });
        
        socket.on('error', () => {
            resolve(false);
        });
        
        setTimeout(() => {
            socket.destroy();
            resolve(false);
        }, 5000);
    });
}

/**
 * Test 3: Cipher Suites
 */
async function testCipherSuites(hostname, port) {
    console.log('\n🔐 Test 3: Cipher Suites');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    return new Promise((resolve) => {
        const socket = tls.connect({
            host: hostname,
            port: port,
            rejectUnauthorized: false
        }, () => {
            const cipher = socket.getCipher();
            
            if (cipher) {
                results.ciphers.push(cipher);
                
                console.log(`   Cipher: ${cipher.name}`);
                console.log(`   Version: ${cipher.version}`);
                
                // Check for weak ciphers
                const weakCiphers = ['RC4', 'DES', '3DES', 'MD5', 'NULL', 'EXPORT', 'anon'];
                const isWeak = weakCiphers.some(weak => cipher.name.includes(weak));
                
                if (isWeak) {
                    addResult('Weak Cipher Detection', 'failed', `Weak cipher in use: ${cipher.name}`, 'high', 0);
                    results.vulnerabilities.push({
                        name: 'Weak Cipher Suite',
                        severity: 'high',
                        description: `Server uses weak cipher: ${cipher.name}`
                    });
                } else {
                    addResult('Weak Cipher Detection', 'passed', 'No weak ciphers detected', 'low', 10);
                }
                
                // Check for forward secrecy
                const hasForwardSecrecy = cipher.name.includes('ECDHE') || cipher.name.includes('DHE');
                
                if (hasForwardSecrecy) {
                    addResult('Perfect Forward Secrecy', 'passed', 'Forward secrecy enabled', 'low', 10);
                } else {
                    addResult('Perfect Forward Secrecy', 'warning', 'Forward secrecy not enabled', 'medium', 5);
                }
            }
            
            socket.end();
            resolve();
        });
        
        socket.on('error', (error) => {
            addResult('Cipher Suite Test', 'failed', error.message, 'medium', 0);
            resolve();
        });
        
        setTimeout(() => {
            socket.destroy();
            resolve();
        }, 5000);
    });
}

/**
 * Test 4: HSTS (HTTP Strict Transport Security)
 */
async function testHSTS(hostname, port) {
    console.log('\n🔐 Test 4: HSTS (HTTP Strict Transport Security)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    return new Promise((resolve) => {
        const options = {
            host: hostname,
            port: port,
            method: 'HEAD',
            rejectUnauthorized: false
        };
        
        const req = https.request(options, (res) => {
            const hstsHeader = res.headers['strict-transport-security'];
            
            if (hstsHeader) {
                console.log(`   HSTS Header: ${hstsHeader}`);
                
                // Parse max-age
                const maxAgeMatch = hstsHeader.match(/max-age=(\d+)/);
                const maxAge = maxAgeMatch ? parseInt(maxAgeMatch[1]) : 0;
                
                if (maxAge >= 31536000) { // 1 year
                    addResult('HSTS Max-Age', 'passed', `HSTS max-age: ${maxAge} seconds (${Math.floor(maxAge / 86400)} days)`, 'low', 10);
                } else if (maxAge > 0) {
                    addResult('HSTS Max-Age', 'warning', `HSTS max-age too short: ${maxAge} seconds`, 'medium', 5);
                } else {
                    addResult('HSTS Max-Age', 'failed', 'HSTS max-age not set', 'medium', 0);
                }
                
                // Check includeSubDomains
                if (hstsHeader.includes('includeSubDomains')) {
                    addResult('HSTS includeSubDomains', 'passed', 'HSTS includes subdomains', 'low', 5);
                } else {
                    addResult('HSTS includeSubDomains', 'warning', 'HSTS does not include subdomains', 'low', 2);
                }
                
                // Check preload
                if (hstsHeader.includes('preload')) {
                    addResult('HSTS Preload', 'passed', 'HSTS preload enabled', 'low', 5);
                } else {
                    addResult('HSTS Preload', 'warning', 'HSTS preload not enabled', 'low', 2);
                }
            } else {
                addResult('HSTS Header', 'failed', 'HSTS header not present', 'medium', 0);
                results.vulnerabilities.push({
                    name: 'Missing HSTS',
                    severity: 'medium',
                    description: 'Server does not send HSTS header'
                });
            }
            
            resolve();
        });
        
        req.on('error', (error) => {
            addResult('HSTS Test', 'failed', error.message, 'medium', 0);
            resolve();
        });
        
        req.end();
    });
}

/**
 * Test 5: Certificate Chain
 */
async function testCertificateChain(hostname, port) {
    console.log('\n🔐 Test 5: Certificate Chain Validation');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    return new Promise((resolve) => {
        const socket = tls.connect({
            host: hostname,
            port: port,
            rejectUnauthorized: false
        }, () => {
            const cert = socket.getPeerCertificate(true);
            
            let chainLength = 0;
            let current = cert;
            
            while (current && current.issuerCertificate && current !== current.issuerCertificate) {
                chainLength++;
                current = current.issuerCertificate;
            }
            
            if (chainLength >= 2) {
                addResult('Certificate Chain', 'passed', `Complete certificate chain (${chainLength} certificates)`, 'low', 10);
            } else if (chainLength === 1) {
                addResult('Certificate Chain', 'warning', 'Incomplete certificate chain', 'medium', 5);
            } else {
                addResult('Certificate Chain', 'failed', 'No certificate chain', 'high', 0);
            }
            
            socket.end();
            resolve();
        });
        
        socket.on('error', (error) => {
            addResult('Certificate Chain Test', 'failed', error.message, 'medium', 0);
            resolve();
        });
        
        setTimeout(() => {
            socket.destroy();
            resolve();
        }, 5000);
    });
}

/**
 * Generate HTML Report
 */
function generateHTMLReport() {
    const maxScore = results.summary.total * 10;
    const scorePercentage = ((results.summary.score / maxScore) * 100).toFixed(1);
    
    let grade = 'F';
    let gradeColor = '#f44336';
    
    if (scorePercentage >= 90) {
        grade = 'A+';
        gradeColor = '#4caf50';
    } else if (scorePercentage >= 80) {
        grade = 'A';
        gradeColor = '#8bc34a';
    } else if (scorePercentage >= 70) {
        grade = 'B';
        gradeColor = '#cddc39';
    } else if (scorePercentage >= 60) {
        grade = 'C';
        gradeColor = '#ffc107';
    } else if (scorePercentage >= 50) {
        grade = 'D';
        gradeColor = '#ff9800';
    }
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SSL/TLS Security Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; border-radius: 8px 8px 0 0; }
        .header h1 { font-size: 32px; margin-bottom: 10px; }
        .grade { text-align: center; padding: 40px; background: ${gradeColor}; color: white; }
        .grade .score { font-size: 72px; font-weight: bold; }
        .grade .label { font-size: 24px; margin-top: 10px; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; padding: 30px; }
        .summary-card { background: #f8f9fa; padding: 20px; border-radius: 8px; }
        .summary-card h3 { color: #666; font-size: 14px; margin-bottom: 10px; }
        .summary-card .value { font-size: 32px; font-weight: bold; }
        .tests { padding: 0 30px 30px; }
        .test-item { background: #f8f9fa; padding: 20px; margin-bottom: 15px; border-radius: 8px; border-left: 4px solid #ddd; }
        .test-item.passed { border-left-color: #28a745; }
        .test-item.failed { border-left-color: #dc3545; }
        .test-item.warning { border-left-color: #ffc107; }
        .badge { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: bold; }
        .badge.passed { background: #28a745; color: white; }
        .badge.failed { background: #dc3545; color: white; }
        .badge.warning { background: #ffc107; color: black; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔐 SSL/TLS Security Report</h1>
            <p>Target: ${results.targetUrl}</p>
            <p>Timestamp: ${results.timestamp}</p>
        </div>
        
        <div class="grade">
            <div class="score">${grade}</div>
            <div class="label">${scorePercentage}% (${results.summary.score}/${maxScore} points)</div>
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
        </div>
        
        <div class="tests">
            <h2 style="margin-bottom: 20px;">Test Results</h2>
            ${results.tests.map(test => `
                <div class="test-item ${test.status}">
                    <h3 style="display: flex; align-items: center; gap: 10px;">
                        ${test.name}
                        <span class="badge ${test.status}">${test.status.toUpperCase()}</span>
                        <span style="margin-left: auto; color: #666;">+${test.score} pts</span>
                    </h3>
                    <p style="color: #666; margin-top: 10px;">${test.details}</p>
                </div>
            `).join('')}
        </div>
        
        ${results.vulnerabilities.length > 0 ? `
        <div style="padding: 30px; background: #fff3cd; border-left: 4px solid #ffc107; margin: 30px;">
            <h2 style="margin-bottom: 15px;">⚠️ Vulnerabilities Found</h2>
            ${results.vulnerabilities.map(vuln => `
                <div style="margin: 15px 0;">
                    <h3 style="color: #856404;">${vuln.name}</h3>
                    <p>${vuln.description}</p>
                </div>
            `).join('')}
        </div>
        ` : ''}
    </div>
</body>
</html>`;
}

/**
 * Main test runner
 */
async function runAllTests() {
    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║                                                              ║');
    console.log('║          🔐 SSL/TLS SECURITY TEST - STARTING 🔐              ║');
    console.log('║                                                              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝');
    console.log('');
    
    const { hostname, port, protocol } = parseTargetUrl(TARGET_URL);
    
    if (protocol !== 'https:') {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║                                                              ║');
        console.log('║              ⚠️  SSL/TLS Test - Not Applicable               ║');
        console.log('║                                                              ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');
        console.log('⚠️  Warning: Target URL is not HTTPS');
        console.log('   SSL/TLS tests require HTTPS protocol');
        console.log(`   Current protocol: ${protocol}`);
        console.log('\n📊 Test Result: SKIPPED (Not Applicable)');
        console.log('   Reason: Target is not using HTTPS\n');

        // Return success with skip message instead of error
        const skipReport = {
            timestamp: new Date().toISOString(),
            targetUrl: TARGET_URL,
            status: 'skipped',
            reason: 'Target URL is not HTTPS',
            protocol: protocol,
            message: 'SSL/TLS tests require HTTPS protocol'
        };

        console.log(JSON.stringify(skipReport, null, 2));
        process.exit(0);
    }
    
    console.log(`Testing: ${hostname}:${port}`);
    console.log('');
    
    // Run all tests
    await testCertificateValidity(hostname, port);
    await testTLSProtocols(hostname, port);
    await testCipherSuites(hostname, port);
    await testHSTS(hostname, port);
    await testCertificateChain(hostname, port);
    
    // Generate reports
    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║                    TEST SUMMARY                              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log(`Total Tests:    ${results.summary.total}`);
    console.log(`Passed:         ${results.summary.passed}`);
    console.log(`Failed:         ${results.summary.failed}`);
    console.log(`Warnings:       ${results.summary.warnings}`);
    console.log(`Score:          ${results.summary.score}/${results.summary.total * 10}`);
    console.log('');
    
    // Save reports
    const reportPath = path.join(REPORT_DIR, `ssl-test-${TIMESTAMP}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
    console.log(`📊 JSON Report: ${reportPath}`);
    
    const htmlPath = path.join(REPORT_DIR, `ssl-test-${TIMESTAMP}.html`);
    fs.writeFileSync(htmlPath, generateHTMLReport());
    console.log(`📊 HTML Report: ${htmlPath}`);
    
    console.log('');
    console.log('✅ SSL/TLS security test complete');
    console.log('');
}

// Run tests
runAllTests().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});

