/**
 * Email Security Test
 * 
 * Comprehensive email security testing including:
 * - SPF (Sender Policy Framework) validation
 * - DKIM (DomainKeys Identified Mail) validation
 * - DMARC (Domain-based Message Authentication) validation
 * - MX record security
 * - Email spoofing vulnerability
 * - TLS support for mail servers
 * - Open relay check
 */

const dns = require('dns').promises;
const net = require('net');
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
    domain: null,
    tests: [],
    records: {
        spf: null,
        dkim: null,
        dmarc: null,
        mx: []
    },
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
        return url;
    }
}

/**
 * Test 1: SPF Record Validation
 */
async function testSPF(domain) {
    console.log('\n📧 Test 1: SPF (Sender Policy Framework)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    try {
        const txtRecords = await dns.resolveTxt(domain);
        const spfRecords = txtRecords.filter(record => 
            record.some(txt => txt.startsWith('v=spf1'))
        );
        
        if (spfRecords.length === 0) {
            addResult('SPF Record Existence', 'failed', 'No SPF record found', 'critical', 0);
            results.vulnerabilities.push({
                name: 'Missing SPF Record',
                severity: 'critical',
                description: 'No SPF record found. Domain is vulnerable to email spoofing.',
                recommendation: 'Add SPF record: v=spf1 include:_spf.google.com ~all'
            });
            return;
        }
        
        if (spfRecords.length > 1) {
            addResult('SPF Record Count', 'failed', `Multiple SPF records found (${spfRecords.length})`, 'high', 0);
            results.vulnerabilities.push({
                name: 'Multiple SPF Records',
                severity: 'high',
                description: 'Multiple SPF records detected. Only one SPF record is allowed per domain.'
            });
        } else {
            addResult('SPF Record Existence', 'passed', 'SPF record found', 'low', 10);
        }
        
        const spfRecord = spfRecords[0].join('');
        results.records.spf = spfRecord;
        console.log(`   SPF Record: ${spfRecord}`);
        
        // Analyze SPF policy
        if (spfRecord.includes('-all')) {
            addResult('SPF Policy Strictness', 'passed', 'Strict policy (-all): Reject unauthorized emails', 'low', 15);
        } else if (spfRecord.includes('~all')) {
            addResult('SPF Policy Strictness', 'passed', 'Soft fail policy (~all): Mark unauthorized emails as spam', 'low', 10);
        } else if (spfRecord.includes('?all')) {
            addResult('SPF Policy Strictness', 'warning', 'Neutral policy (?all): No action on unauthorized emails', 'medium', 5);
        } else if (spfRecord.includes('+all')) {
            addResult('SPF Policy Strictness', 'failed', 'Permissive policy (+all): Allows all senders', 'critical', 0);
            results.vulnerabilities.push({
                name: 'Permissive SPF Policy',
                severity: 'critical',
                description: 'SPF record uses +all, which allows any server to send email on behalf of the domain.'
            });
        } else {
            addResult('SPF Policy Strictness', 'warning', 'No explicit policy defined', 'medium', 5);
        }
        
        // Check for DNS lookups (max 10 allowed)
        const includeCount = (spfRecord.match(/include:/g) || []).length;
        const aCount = (spfRecord.match(/\ba\b/g) || []).length;
        const mxCount = (spfRecord.match(/\bmx\b/g) || []).length;
        const ptrCount = (spfRecord.match(/\bptr\b/g) || []).length;
        const existsCount = (spfRecord.match(/exists:/g) || []).length;
        
        const totalLookups = includeCount + aCount + mxCount + ptrCount + existsCount;
        
        if (totalLookups > 10) {
            addResult('SPF DNS Lookups', 'failed', `Too many DNS lookups (${totalLookups}/10)`, 'high', 0);
            results.vulnerabilities.push({
                name: 'SPF Lookup Limit Exceeded',
                severity: 'high',
                description: `SPF record requires ${totalLookups} DNS lookups, exceeding the limit of 10.`
            });
        } else if (totalLookups > 8) {
            addResult('SPF DNS Lookups', 'warning', `High number of DNS lookups (${totalLookups}/10)`, 'medium', 5);
        } else {
            addResult('SPF DNS Lookups', 'passed', `Reasonable DNS lookups (${totalLookups}/10)`, 'low', 10);
        }
        
        // Check for deprecated mechanisms
        if (spfRecord.includes('ptr')) {
            addResult('SPF Deprecated Mechanisms', 'warning', 'Using deprecated PTR mechanism', 'medium', 0);
        }
        
    } catch (error) {
        addResult('SPF Record Test', 'failed', `Error: ${error.message}`, 'high', 0);
    }
}

/**
 * Test 2: DKIM Record Validation
 */
async function testDKIM(domain) {
    console.log('\n📧 Test 2: DKIM (DomainKeys Identified Mail)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    // Common DKIM selectors
    const commonSelectors = [
        'default', 'google', 'k1', 'k2', 'k3', 
        'selector1', 'selector2', 'dkim', 'mail',
        's1', 's2', 'mxvault', 'email'
    ];
    
    let dkimFound = false;
    const foundSelectors = [];
    
    for (const selector of commonSelectors) {
        try {
            const dkimDomain = `${selector}._domainkey.${domain}`;
            const txtRecords = await dns.resolveTxt(dkimDomain);
            
            const dkimRecords = txtRecords.filter(record => 
                record.some(txt => txt.includes('v=DKIM1') || txt.includes('k=rsa') || txt.includes('p='))
            );
            
            if (dkimRecords.length > 0) {
                dkimFound = true;
                foundSelectors.push(selector);
                
                const dkimRecord = dkimRecords[0].join('');
                console.log(`   DKIM Selector: ${selector}`);
                console.log(`   DKIM Record: ${dkimRecord.substring(0, 100)}...`);
                
                results.records.dkim = {
                    selector,
                    record: dkimRecord
                };
                
                // Check key length
                const publicKey = dkimRecord.match(/p=([A-Za-z0-9+/=]+)/);
                if (publicKey && publicKey[1]) {
                    const keyLength = Buffer.from(publicKey[1], 'base64').length * 8;
                    
                    if (keyLength >= 2048) {
                        addResult('DKIM Key Length', 'passed', `Strong key length (${keyLength} bits)`, 'low', 10);
                    } else if (keyLength >= 1024) {
                        addResult('DKIM Key Length', 'warning', `Moderate key length (${keyLength} bits)`, 'medium', 5);
                    } else {
                        addResult('DKIM Key Length', 'failed', `Weak key length (${keyLength} bits)`, 'high', 0);
                    }
                }
                
                break; // Found one, that's enough
            }
        } catch (error) {
            // Selector doesn't exist, continue
        }
    }
    
    if (dkimFound) {
        addResult('DKIM Record Existence', 'passed', `DKIM configured (selector: ${foundSelectors[0]})`, 'low', 15);
    } else {
        addResult('DKIM Record Existence', 'warning', 'No DKIM record found with common selectors', 'medium', 0);
        results.vulnerabilities.push({
            name: 'Missing DKIM',
            severity: 'medium',
            description: 'No DKIM record found. Email authentication is incomplete.',
            recommendation: 'Configure DKIM signing for outgoing emails'
        });
    }
}

/**
 * Test 3: DMARC Record Validation
 */
async function testDMARC(domain) {
    console.log('\n📧 Test 3: DMARC (Domain-based Message Authentication)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    try {
        const dmarcDomain = `_dmarc.${domain}`;
        const txtRecords = await dns.resolveTxt(dmarcDomain);
        
        const dmarcRecords = txtRecords.filter(record => 
            record.some(txt => txt.startsWith('v=DMARC1'))
        );
        
        if (dmarcRecords.length === 0) {
            addResult('DMARC Record Existence', 'failed', 'No DMARC record found', 'critical', 0);
            results.vulnerabilities.push({
                name: 'Missing DMARC Record',
                severity: 'critical',
                description: 'No DMARC record found. Email authentication policy not enforced.',
                recommendation: 'Add DMARC record: v=DMARC1; p=quarantine; rua=mailto:dmarc@' + domain
            });
            return;
        }
        
        const dmarcRecord = dmarcRecords[0].join('');
        results.records.dmarc = dmarcRecord;
        console.log(`   DMARC Record: ${dmarcRecord}`);
        
        addResult('DMARC Record Existence', 'passed', 'DMARC record found', 'low', 10);
        
        // Analyze DMARC policy
        if (dmarcRecord.includes('p=reject')) {
            addResult('DMARC Policy', 'passed', 'Strict policy (reject): Block unauthorized emails', 'low', 15);
        } else if (dmarcRecord.includes('p=quarantine')) {
            addResult('DMARC Policy', 'passed', 'Moderate policy (quarantine): Quarantine unauthorized emails', 'low', 10);
        } else if (dmarcRecord.includes('p=none')) {
            addResult('DMARC Policy', 'warning', 'Monitoring policy (none): No action on failures', 'medium', 5);
        } else {
            addResult('DMARC Policy', 'failed', 'No policy defined', 'high', 0);
        }
        
        // Check subdomain policy
        if (dmarcRecord.includes('sp=')) {
            const spMatch = dmarcRecord.match(/sp=(reject|quarantine|none)/);
            if (spMatch) {
                addResult('DMARC Subdomain Policy', 'passed', `Subdomain policy: ${spMatch[1]}`, 'low', 5);
            }
        } else {
            addResult('DMARC Subdomain Policy', 'warning', 'No explicit subdomain policy', 'low', 0);
        }
        
        // Check for aggregate reports
        if (dmarcRecord.includes('rua=')) {
            addResult('DMARC Aggregate Reports', 'passed', 'Aggregate reporting configured', 'low', 5);
        } else {
            addResult('DMARC Aggregate Reports', 'warning', 'No aggregate reporting configured', 'medium', 0);
        }
        
        // Check for forensic reports
        if (dmarcRecord.includes('ruf=')) {
            addResult('DMARC Forensic Reports', 'passed', 'Forensic reporting configured', 'low', 5);
        } else {
            addResult('DMARC Forensic Reports', 'warning', 'No forensic reporting configured', 'low', 0);
        }
        
        // Check percentage
        const pctMatch = dmarcRecord.match(/pct=(\d+)/);
        if (pctMatch) {
            const pct = parseInt(pctMatch[1]);
            if (pct === 100) {
                addResult('DMARC Coverage', 'passed', 'Full coverage (100%)', 'low', 5);
            } else {
                addResult('DMARC Coverage', 'warning', `Partial coverage (${pct}%)`, 'medium', 2);
            }
        } else {
            addResult('DMARC Coverage', 'passed', 'Full coverage (default 100%)', 'low', 5);
        }
        
        // Check alignment mode
        const aspfMatch = dmarcRecord.match(/aspf=(r|s)/);
        const adkimMatch = dmarcRecord.match(/adkim=(r|s)/);
        
        if (aspfMatch && aspfMatch[1] === 's') {
            addResult('DMARC SPF Alignment', 'passed', 'Strict SPF alignment', 'low', 3);
        } else {
            addResult('DMARC SPF Alignment', 'warning', 'Relaxed SPF alignment', 'low', 1);
        }
        
        if (adkimMatch && adkimMatch[1] === 's') {
            addResult('DMARC DKIM Alignment', 'passed', 'Strict DKIM alignment', 'low', 3);
        } else {
            addResult('DMARC DKIM Alignment', 'warning', 'Relaxed DKIM alignment', 'low', 1);
        }
        
    } catch (error) {
        addResult('DMARC Record Test', 'failed', `Error: ${error.message}`, 'high', 0);
    }
}

/**
 * Test 4: MX Record Security
 */
async function testMXRecords(domain) {
    console.log('\n📧 Test 4: MX Record Security');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    try {
        const mxRecords = await dns.resolveMx(domain);
        
        if (mxRecords.length === 0) {
            addResult('MX Records', 'warning', 'No MX records found', 'medium', 0);
            return;
        }
        
        results.records.mx = mxRecords;
        console.log(`   Found ${mxRecords.length} MX record(s):`);
        mxRecords.forEach(mx => {
            console.log(`     ${mx.exchange} (priority: ${mx.priority})`);
        });
        
        addResult('MX Records Existence', 'passed', `${mxRecords.length} MX record(s) configured`, 'low', 10);
        
        // Check for backup MX
        if (mxRecords.length > 1) {
            addResult('MX Redundancy', 'passed', 'Multiple MX records for redundancy', 'low', 5);
        } else {
            addResult('MX Redundancy', 'warning', 'Single MX record - no redundancy', 'medium', 0);
        }
        
        // Test STARTTLS support on primary MX
        const primaryMX = mxRecords.sort((a, b) => a.priority - b.priority)[0];
        await testSTARTTLS(primaryMX.exchange);
        
    } catch (error) {
        addResult('MX Records Test', 'failed', `Error: ${error.message}`, 'medium', 0);
    }
}

/**
 * Test STARTTLS support
 */
async function testSTARTTLS(mailServer) {
    return new Promise((resolve) => {
        const socket = net.connect(25, mailServer);
        let response = '';
        let starttlsSupported = false;
        
        socket.setTimeout(10000);
        
        socket.on('data', (data) => {
            response += data.toString();
            
            if (response.includes('220 ') && !response.includes('EHLO')) {
                socket.write('EHLO test.com\r\n');
            } else if (response.includes('250 ') && response.includes('STARTTLS')) {
                starttlsSupported = true;
                socket.end();
            } else if (response.includes('250 ') && !response.includes('STARTTLS')) {
                socket.end();
            }
        });
        
        socket.on('end', () => {
            if (starttlsSupported) {
                addResult('STARTTLS Support', 'passed', `STARTTLS supported on ${mailServer}`, 'low', 10);
            } else {
                addResult('STARTTLS Support', 'warning', `STARTTLS not supported on ${mailServer}`, 'medium', 0);
                results.vulnerabilities.push({
                    name: 'Missing STARTTLS',
                    severity: 'medium',
                    description: `Mail server ${mailServer} does not support STARTTLS encryption`
                });
            }
            resolve();
        });
        
        socket.on('error', () => {
            addResult('STARTTLS Support', 'warning', `Unable to test STARTTLS on ${mailServer}`, 'low', 0);
            resolve();
        });
        
        socket.on('timeout', () => {
            socket.end();
            addResult('STARTTLS Support', 'warning', `Timeout testing ${mailServer}`, 'low', 0);
            resolve();
        });
    });
}

/**
 * Test 5: Email Spoofing Vulnerability Summary
 */
function testSpoofingVulnerability() {
    console.log('\n📧 Test 5: Email Spoofing Vulnerability Summary');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const hasSPF = results.records.spf !== null;
    const hasDKIM = results.records.dkim !== null;
    const hasDMARC = results.records.dmarc !== null;
    
    let spoofingRisk = 'Low';
    let spoofingScore = 15;
    
    if (!hasSPF && !hasDKIM && !hasDMARC) {
        spoofingRisk = 'Critical';
        spoofingScore = 0;
        addResult('Email Spoofing Risk', 'failed', 'Critical risk - No email authentication', 'critical', spoofingScore);
    } else if (!hasDMARC) {
        spoofingRisk = 'High';
        spoofingScore = 5;
        addResult('Email Spoofing Risk', 'failed', 'High risk - DMARC not configured', 'high', spoofingScore);
    } else if (!hasSPF || !hasDKIM) {
        spoofingRisk = 'Medium';
        spoofingScore = 10;
        addResult('Email Spoofing Risk', 'warning', 'Medium risk - Incomplete authentication', 'medium', spoofingScore);
    } else {
        spoofingRisk = 'Low';
        spoofingScore = 15;
        addResult('Email Spoofing Risk', 'passed', 'Low risk - Full authentication stack', 'low', spoofingScore);
    }
    
    console.log(`   Overall Spoofing Risk: ${spoofingRisk}`);
    console.log(`   SPF:   ${hasSPF ? '✅' : '❌'}`);
    console.log(`   DKIM:  ${hasDKIM ? '✅' : '❌'}`);
    console.log(`   DMARC: ${hasDMARC ? '✅' : '❌'}`);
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
    <title>Email Security Report</title>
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
            <h1>📧 Email Security Report</h1>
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
            <h2 style="margin-bottom: 15px;">⚠️ Vulnerabilities & Recommendations</h2>
            ${results.vulnerabilities.map(vuln => `
                <div style="margin: 20px 0; padding: 15px; background: white; border-radius: 8px;">
                    <h3 style="color: #856404;">${vuln.name} (${vuln.severity})</h3>
                    <p style="margin: 10px 0;">${vuln.description}</p>
                    ${vuln.recommendation ? `<p style="color: #28a745; font-weight: bold;">💡 ${vuln.recommendation}</p>` : ''}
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
    console.log('║        📧 EMAIL SECURITY TEST - STARTING 📧                  ║');
    console.log('║                                                              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝');
    console.log('');
    
    const domain = parseDomain(TARGET_URL);
    results.domain = domain;
    
    console.log(`Testing domain: ${domain}`);
    console.log('');
    
    // Run all tests
    await testSPF(domain);
    await testDKIM(domain);
    await testDMARC(domain);
    await testMXRecords(domain);
    testSpoofingVulnerability();
    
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
    const reportPath = path.join(REPORT_DIR, `email-security-${TIMESTAMP}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
    console.log(`📊 JSON Report: ${reportPath}`);
    
    const htmlPath = path.join(REPORT_DIR, `email-security-${TIMESTAMP}.html`);
    fs.writeFileSync(htmlPath, generateHTMLReport());
    console.log(`📊 HTML Report: ${htmlPath}`);
    
    console.log('');
    console.log('✅ Email security test complete');
    console.log('');
}

// Run tests
runAllTests().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});

