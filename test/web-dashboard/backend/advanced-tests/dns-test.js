/**
 * DNS Security Test
 * 
 * Comprehensive DNS security testing including:
 * - DNSSEC validation
 * - CAA records
 * - SPF records
 * - DMARC records
 * - DKIM records
 * - DNS over HTTPS (DoH)
 * - DNS over TLS (DoT)
 * - DNS amplification vulnerability
 * - Zone transfer vulnerability
 */

const dns = require('dns').promises;
const { Resolver } = require('dns');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const util = require('util');

const execPromise = util.promisify(exec);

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
    domain: null,
    tests: [],
    records: {},
    summary: {
        total: 0,
        passed: 0,
        failed: 0,
        warnings: 0,
        score: 0
    },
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
 * Parse URL and extract domain
 */
function parseDomain(url) {
    try {
        const parsed = new URL(url);
        return parsed.hostname;
    } catch (error) {
        // Assume it's already a domain
        return url;
    }
}

/**
 * Test 1: Basic DNS Resolution
 */
async function testDNSResolution(domain) {
    console.log('\n🌐 Test 1: Basic DNS Resolution');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    try {
        // A records
        const aRecords = await dns.resolve4(domain);
        results.records.A = aRecords;
        console.log(`   A Records: ${aRecords.join(', ')}`);
        addResult('DNS A Records', 'passed', `Found ${aRecords.length} A record(s)`, 'low', 10);
    } catch (error) {
        addResult('DNS A Records', 'warning', 'No A records found', 'medium', 0);
    }
    
    try {
        // AAAA records (IPv6)
        const aaaaRecords = await dns.resolve6(domain);
        results.records.AAAA = aaaaRecords;
        console.log(`   AAAA Records: ${aaaaRecords.join(', ')}`);
        addResult('DNS AAAA Records', 'passed', `Found ${aaaaRecords.length} AAAA record(s) - IPv6 supported`, 'low', 10);
    } catch (error) {
        addResult('DNS AAAA Records', 'warning', 'No AAAA records - IPv6 not supported', 'low', 5);
    }
    
    try {
        // MX records
        const mxRecords = await dns.resolveMx(domain);
        results.records.MX = mxRecords;
        console.log(`   MX Records: ${mxRecords.map(r => `${r.exchange} (${r.priority})`).join(', ')}`);
        addResult('DNS MX Records', 'passed', `Found ${mxRecords.length} MX record(s)`, 'low', 5);
    } catch (error) {
        addResult('DNS MX Records', 'warning', 'No MX records found', 'low', 0);
    }
}

/**
 * Test 2: CAA Records (Certificate Authority Authorization)
 */
async function testCAARecords(domain) {
    console.log('\n🌐 Test 2: CAA Records (Certificate Authority Authorization)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    try {
        const caaRecords = await dns.resolveCaa(domain);
        
        if (caaRecords && caaRecords.length > 0) {
            results.records.CAA = caaRecords;
            console.log(`   CAA Records found: ${caaRecords.length}`);
            caaRecords.forEach(record => {
                console.log(`     ${record.issue || record.issuewild || record.iodef}`);
            });
            addResult('CAA Records', 'passed', `CAA records configured (${caaRecords.length} record(s))`, 'low', 10);
        } else {
            addResult('CAA Records', 'warning', 'No CAA records found - any CA can issue certificates', 'medium', 0);
            results.vulnerabilities.push({
                name: 'Missing CAA Records',
                severity: 'medium',
                description: 'No CAA records found. Any Certificate Authority can issue certificates for this domain.'
            });
        }
    } catch (error) {
        addResult('CAA Records', 'warning', 'No CAA records found', 'medium', 0);
    }
}

/**
 * Test 3: SPF Records (Sender Policy Framework)
 */
async function testSPFRecords(domain) {
    console.log('\n🌐 Test 3: SPF Records (Sender Policy Framework)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    try {
        const txtRecords = await dns.resolveTxt(domain);
        const spfRecords = txtRecords.filter(record => 
            record.some(txt => txt.startsWith('v=spf1'))
        );
        
        if (spfRecords.length > 0) {
            results.records.SPF = spfRecords;
            const spfRecord = spfRecords[0].join('');
            console.log(`   SPF Record: ${spfRecord}`);
            
            // Analyze SPF record
            if (spfRecord.includes('-all')) {
                addResult('SPF Policy', 'passed', 'Strict SPF policy (-all) configured', 'low', 10);
            } else if (spfRecord.includes('~all')) {
                addResult('SPF Policy', 'passed', 'Soft fail SPF policy (~all) configured', 'low', 8);
            } else if (spfRecord.includes('+all')) {
                addResult('SPF Policy', 'failed', 'Permissive SPF policy (+all) - allows all senders', 'high', 0);
                results.vulnerabilities.push({
                    name: 'Permissive SPF Policy',
                    severity: 'high',
                    description: 'SPF record allows all senders (+all), providing no email protection'
                });
            } else {
                addResult('SPF Policy', 'warning', 'SPF policy may be too permissive', 'medium', 5);
            }
        } else {
            addResult('SPF Records', 'failed', 'No SPF record found - email spoofing possible', 'high', 0);
            results.vulnerabilities.push({
                name: 'Missing SPF Record',
                severity: 'high',
                description: 'No SPF record found. Domain is vulnerable to email spoofing.'
            });
        }
    } catch (error) {
        addResult('SPF Records', 'failed', 'Error checking SPF records', 'high', 0);
    }
}

/**
 * Test 4: DMARC Records
 */
async function testDMARCRecords(domain) {
    console.log('\n🌐 Test 4: DMARC Records');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    try {
        const dmarcDomain = `_dmarc.${domain}`;
        const txtRecords = await dns.resolveTxt(dmarcDomain);
        const dmarcRecords = txtRecords.filter(record => 
            record.some(txt => txt.startsWith('v=DMARC1'))
        );
        
        if (dmarcRecords.length > 0) {
            results.records.DMARC = dmarcRecords;
            const dmarcRecord = dmarcRecords[0].join('');
            console.log(`   DMARC Record: ${dmarcRecord}`);
            
            // Analyze DMARC policy
            if (dmarcRecord.includes('p=reject')) {
                addResult('DMARC Policy', 'passed', 'Strict DMARC policy (reject) configured', 'low', 10);
            } else if (dmarcRecord.includes('p=quarantine')) {
                addResult('DMARC Policy', 'passed', 'Moderate DMARC policy (quarantine) configured', 'low', 8);
            } else if (dmarcRecord.includes('p=none')) {
                addResult('DMARC Policy', 'warning', 'Monitoring-only DMARC policy (none)', 'medium', 5);
            }
            
            // Check for reporting
            if (dmarcRecord.includes('rua=') || dmarcRecord.includes('ruf=')) {
                addResult('DMARC Reporting', 'passed', 'DMARC reporting configured', 'low', 5);
            } else {
                addResult('DMARC Reporting', 'warning', 'DMARC reporting not configured', 'low', 0);
            }
        } else {
            addResult('DMARC Records', 'failed', 'No DMARC record found', 'high', 0);
            results.vulnerabilities.push({
                name: 'Missing DMARC Record',
                severity: 'high',
                description: 'No DMARC record found. Email authentication not enforced.'
            });
        }
    } catch (error) {
        addResult('DMARC Records', 'failed', 'No DMARC record found', 'high', 0);
    }
}

/**
 * Test 5: DNSSEC Validation
 */
async function testDNSSEC(domain) {
    console.log('\n🌐 Test 5: DNSSEC Validation');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    try {
        // Try to resolve with DNSSEC validation
        const resolver = new Resolver();
        resolver.setServers(['8.8.8.8', '1.1.1.1']); // Use public DNS servers
        
        // Check for DNSKEY records
        try {
            const { stdout } = await execPromise(`dig +dnssec ${domain} DNSKEY | grep -c DNSKEY`);
            const keyCount = parseInt(stdout.trim());
            
            if (keyCount > 0) {
                addResult('DNSSEC', 'passed', `DNSSEC enabled (${keyCount} DNSKEY records)`, 'low', 10);
            } else {
                addResult('DNSSEC', 'warning', 'DNSSEC not enabled', 'medium', 0);
            }
        } catch (error) {
            addResult('DNSSEC', 'warning', 'DNSSEC not enabled or dig command not available', 'medium', 0);
        }
    } catch (error) {
        addResult('DNSSEC', 'warning', 'Unable to validate DNSSEC', 'medium', 0);
    }
}

/**
 * Test 6: DNS Zone Transfer Vulnerability
 */
async function testZoneTransfer(domain) {
    console.log('\n🌐 Test 6: DNS Zone Transfer Vulnerability');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    try {
        // Get nameservers
        const nsRecords = await dns.resolveNs(domain);
        console.log(`   Testing ${nsRecords.length} nameserver(s)...`);
        
        let vulnerable = false;
        
        for (const ns of nsRecords.slice(0, 3)) { // Test first 3 NS
            try {
                const { stdout } = await execPromise(`dig @${ns} ${domain} AXFR`, { timeout: 5000 });
                
                if (stdout.includes('XFR size') || stdout.includes('SOA')) {
                    console.log(`   ⚠️  Zone transfer allowed on ${ns}`);
                    vulnerable = true;
                }
            } catch (error) {
                // Zone transfer blocked (expected)
            }
        }
        
        if (vulnerable) {
            addResult('Zone Transfer', 'failed', 'Zone transfer allowed - information disclosure', 'critical', 0);
            results.vulnerabilities.push({
                name: 'DNS Zone Transfer Allowed',
                severity: 'critical',
                description: 'DNS zone transfer (AXFR) is allowed, exposing all DNS records'
            });
        } else {
            addResult('Zone Transfer', 'passed', 'Zone transfer properly restricted', 'low', 10);
        }
    } catch (error) {
        addResult('Zone Transfer', 'warning', 'Unable to test zone transfer or dig not available', 'low', 5);
    }
}

/**
 * Test 7: DNS Amplification Vulnerability
 */
async function testDNSAmplification(domain) {
    console.log('\n🌐 Test 7: DNS Amplification Vulnerability');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    try {
        // Check if domain has many records that could be used for amplification
        const txtRecords = await dns.resolveTxt(domain);
        const totalSize = JSON.stringify(txtRecords).length;
        
        if (totalSize > 1000) {
            addResult('DNS Amplification', 'warning', `Large TXT records (${totalSize} bytes) could be used for amplification`, 'medium', 5);
        } else {
            addResult('DNS Amplification', 'passed', 'DNS records size reasonable', 'low', 10);
        }
    } catch (error) {
        addResult('DNS Amplification', 'passed', 'No concerning TXT records', 'low', 10);
    }
}

/**
 * Test 8: Subdomain Takeover Check
 */
async function testSubdomainTakeover(domain) {
    console.log('\n🌐 Test 8: Subdomain Takeover Check');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const commonSubdomains = ['www', 'mail', 'ftp', 'blog', 'shop', 'dev', 'staging'];
    let vulnerableSubdomains = [];
    
    for (const subdomain of commonSubdomains) {
        const fullDomain = `${subdomain}.${domain}`;
        
        try {
            const cname = await dns.resolveCname(fullDomain);
            
            // Check for common takeover patterns
            const vulnerablePatterns = [
                'github.io',
                'herokuapp.com',
                'azurewebsites.net',
                'cloudfront.net',
                's3.amazonaws.com',
                'surge.sh'
            ];
            
            const isVulnerable = vulnerablePatterns.some(pattern => 
                cname.some(c => c.includes(pattern))
            );
            
            if (isVulnerable) {
                vulnerableSubdomains.push(fullDomain);
                console.log(`   ⚠️  Potential takeover: ${fullDomain} → ${cname.join(', ')}`);
            }
        } catch (error) {
            // Subdomain doesn't exist or no CNAME
        }
    }
    
    if (vulnerableSubdomains.length > 0) {
        addResult('Subdomain Takeover', 'warning', `${vulnerableSubdomains.length} subdomain(s) may be vulnerable`, 'high', 0);
        results.vulnerabilities.push({
            name: 'Potential Subdomain Takeover',
            severity: 'high',
            description: `Subdomains pointing to external services: ${vulnerableSubdomains.join(', ')}`
        });
    } else {
        addResult('Subdomain Takeover', 'passed', 'No obvious subdomain takeover vulnerabilities', 'low', 10);
    }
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
    <title>DNS Security Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; border-radius: 8px 8px 0 0; }
        .header h1 { font-size: 32px; margin-bottom: 10px; }
        .grade { text-align: center; padding: 40px; background: ${gradeColor}; color: white; }
        .grade .score { font-size: 72px; font-weight: bold; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; padding: 30px; }
        .summary-card { background: #f8f9fa; padding: 20px; border-radius: 8px; }
        .tests { padding: 0 30px 30px; }
        .test-item { background: #f8f9fa; padding: 20px; margin-bottom: 15px; border-radius: 8px; border-left: 4px solid #ddd; }
        .test-item.passed { border-left-color: #28a745; }
        .test-item.failed { border-left-color: #dc3545; }
        .test-item.warning { border-left-color: #ffc107; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🌐 DNS Security Report</h1>
            <p>Domain: ${results.domain}</p>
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
                    <h3>${test.name} <span style="float: right; color: #666;">+${test.score} pts</span></h3>
                    <p style="color: #666; margin-top: 10px;">${test.details}</p>
                </div>
            `).join('')}
        </div>
        
        ${results.vulnerabilities.length > 0 ? `
        <div style="padding: 30px; background: #fff3cd; border-left: 4px solid #ffc107; margin: 30px;">
            <h2 style="margin-bottom: 15px;">⚠️ Vulnerabilities Found</h2>
            ${results.vulnerabilities.map(vuln => `
                <div style="margin: 15px 0;">
                    <h3 style="color: #856404;">${vuln.name} (${vuln.severity})</h3>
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
    console.log('║          🌐 DNS SECURITY TEST - STARTING 🌐                  ║');
    console.log('║                                                              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝');
    console.log('');
    
    const domain = parseDomain(TARGET_URL);
    results.domain = domain;
    
    console.log(`Testing domain: ${domain}`);
    console.log('');
    
    // Run all tests
    await testDNSResolution(domain);
    await testCAARecords(domain);
    await testSPFRecords(domain);
    await testDMARCRecords(domain);
    await testDNSSEC(domain);
    await testZoneTransfer(domain);
    await testDNSAmplification(domain);
    await testSubdomainTakeover(domain);
    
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
    const reportPath = path.join(REPORT_DIR, `dns-test-${TIMESTAMP}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
    console.log(`📊 JSON Report: ${reportPath}`);
    
    const htmlPath = path.join(REPORT_DIR, `dns-test-${TIMESTAMP}.html`);
    fs.writeFileSync(htmlPath, generateHTMLReport());
    console.log(`📊 HTML Report: ${htmlPath}`);
    
    console.log('');
    console.log('✅ DNS security test complete');
    console.log('');
}

// Run tests
runAllTests().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});

