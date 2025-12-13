/**
 * DNS Security Test
 * Tests for DNS configuration, DNSSEC, and DNS-related vulnerabilities
 */

const dns = require('dns');
const { URL } = require('url');

class DNSSecurityTest {
    constructor() {
        this.results = [];
        this.target = null;
    }

    async run(targetUrl) {
        console.log('\n🌐 DNS Security Test');
        console.log('═'.repeat(50));

        try {
            const url = new URL(targetUrl);
            this.target = url.hostname;

            // Run all DNS tests
            await this.testDNSResolution();
            await this.testMXRecords();
            await this.testTXTRecords();
            await this.testSPFRecord();
            await this.testDMARCRecord();
            await this.testDKIMIndicators();
            await this.testNSRecords();
            await this.testCAARecords();
            await this.testDNSSEC();
            await this.testZoneTransfer();
            await this.testReverseDNS();
            await this.testDNSRebinding();

        } catch (error) {
            this.addResult('DNS Test Error', 'ERROR', error.message);
        }

        return this.generateReport();
    }

    async testDNSResolution() {
        return new Promise((resolve) => {
            dns.resolve4(this.target, (err, addresses) => {
                if (err) {
                    this.addResult('A Record (IPv4)', 'WARN', `No A record: ${err.code}`);
                } else {
                    this.addResult('A Record (IPv4)', 'PASS', addresses.join(', '));
                }
                resolve();
            });
        });
    }

    async testMXRecords() {
        return new Promise((resolve) => {
            dns.resolveMx(this.target, (err, addresses) => {
                if (err) {
                    this.addResult('MX Records', 'INFO', 'No MX records (may be intentional)');
                } else {
                    const mxList = addresses
                        .sort((a, b) => a.priority - b.priority)
                        .map(mx => `${mx.exchange} (priority: ${mx.priority})`)
                        .join(', ');
                    this.addResult('MX Records', 'PASS', mxList);
                }
                resolve();
            });
        });
    }

    async testTXTRecords() {
        return new Promise((resolve) => {
            dns.resolveTxt(this.target, (err, records) => {
                if (err) {
                    this.addResult('TXT Records', 'INFO', 'No TXT records found');
                } else {
                    const count = records.length;
                    this.addResult('TXT Records', 'PASS', `${count} TXT record(s) found`);
                    
                    // Log each TXT record
                    records.forEach((record, i) => {
                        const text = record.join('');
                        if (text.length < 100) {
                            console.log(`      TXT[${i + 1}]: ${text}`);
                        } else {
                            console.log(`      TXT[${i + 1}]: ${text.substring(0, 97)}...`);
                        }
                    });
                }
                resolve();
            });
        });
    }

    async testSPFRecord() {
        return new Promise((resolve) => {
            dns.resolveTxt(this.target, (err, records) => {
                if (err) {
                    this.addResult('SPF Record', 'WARN', 'Could not check SPF');
                    resolve();
                    return;
                }

                const spfRecord = records.find(r => 
                    r.some(part => part.toLowerCase().startsWith('v=spf1')));

                if (spfRecord) {
                    const spf = spfRecord.join('');
                    
                    // Check for common issues
                    const issues = [];
                    if (spf.includes('+all')) {
                        issues.push('Uses +all (DANGEROUS - allows all)');
                    }
                    if (spf.includes('?all')) {
                        issues.push('Uses ?all (neutral - not recommended)');
                    }
                    if (!spf.includes('-all') && !spf.includes('~all')) {
                        issues.push('Missing strict -all or ~all');
                    }

                    if (issues.length > 0) {
                        this.addResult('SPF Record', 'WARN', issues.join('; '));
                    } else {
                        this.addResult('SPF Record', 'PASS', 'Valid SPF configuration');
                    }
                } else {
                    this.addResult('SPF Record', 'FAIL', 
                        'No SPF record - email spoofing possible');
                }
                resolve();
            });
        });
    }

    async testDMARCRecord() {
        return new Promise((resolve) => {
            dns.resolveTxt(`_dmarc.${this.target}`, (err, records) => {
                if (err) {
                    this.addResult('DMARC Record', 'FAIL', 
                        'No DMARC record - email authentication weak');
                    resolve();
                    return;
                }

                const dmarcRecord = records.find(r => 
                    r.some(part => part.toLowerCase().startsWith('v=dmarc1')));

                if (dmarcRecord) {
                    const dmarc = dmarcRecord.join('');
                    
                    // Check policy
                    const policyMatch = dmarc.match(/p=(none|quarantine|reject)/i);
                    const policy = policyMatch ? policyMatch[1].toLowerCase() : 'unknown';

                    if (policy === 'reject') {
                        this.addResult('DMARC Record', 'PASS', 'Policy: reject (strictest)');
                    } else if (policy === 'quarantine') {
                        this.addResult('DMARC Record', 'PASS', 'Policy: quarantine (moderate)');
                    } else if (policy === 'none') {
                        this.addResult('DMARC Record', 'WARN', 
                            'Policy: none (monitoring only - consider upgrading)');
                    } else {
                        this.addResult('DMARC Record', 'WARN', 'Policy not clearly defined');
                    }
                } else {
                    this.addResult('DMARC Record', 'FAIL', 'Invalid DMARC record format');
                }
                resolve();
            });
        });
    }

    async testDKIMIndicators() {
        // DKIM requires knowing the selector, so we check common ones
        const commonSelectors = ['default', 'google', 'selector1', 'selector2', 'k1', 'dkim'];
        let found = false;

        for (const selector of commonSelectors) {
            try {
                const result = await new Promise((resolve) => {
                    dns.resolveTxt(`${selector}._domainkey.${this.target}`, (err, records) => {
                        if (!err && records.length > 0) {
                            resolve({ selector, records });
                        } else {
                            resolve(null);
                        }
                    });
                });

                if (result) {
                    this.addResult('DKIM Record', 'PASS', 
                        `Found DKIM selector: ${result.selector}`);
                    found = true;
                    break;
                }
            } catch (e) {
                // Continue checking other selectors
            }
        }

        if (!found) {
            this.addResult('DKIM Record', 'INFO', 
                'No common DKIM selectors found (may use custom selector)');
        }
    }

    async testNSRecords() {
        return new Promise((resolve) => {
            dns.resolveNs(this.target, (err, addresses) => {
                if (err) {
                    // Try parent domain
                    const parts = this.target.split('.');
                    if (parts.length > 2) {
                        const parent = parts.slice(1).join('.');
                        dns.resolveNs(parent, (err2, addresses2) => {
                            if (!err2) {
                                this.addResult('NS Records', 'PASS', 
                                    `${addresses2.length} nameserver(s): ${addresses2.slice(0, 3).join(', ')}`);
                            } else {
                                this.addResult('NS Records', 'WARN', 'Could not resolve NS records');
                            }
                            resolve();
                        });
                    } else {
                        this.addResult('NS Records', 'WARN', 'Could not resolve NS records');
                        resolve();
                    }
                } else {
                    if (addresses.length < 2) {
                        this.addResult('NS Records', 'WARN', 
                            'Only 1 nameserver - no redundancy');
                    } else {
                        this.addResult('NS Records', 'PASS', 
                            `${addresses.length} nameserver(s): ${addresses.slice(0, 3).join(', ')}`);
                    }
                    resolve();
                }
            });
        });
    }

    async testCAARecords() {
        return new Promise((resolve) => {
            dns.resolveCaa(this.target, (err, records) => {
                if (err || !records || records.length === 0) {
                    this.addResult('CAA Records', 'WARN', 
                        'No CAA records - any CA can issue certificates');
                } else {
                    const issuers = records
                        .filter(r => r.issue || r.issuewild)
                        .map(r => r.issue || r.issuewild);
                    
                    this.addResult('CAA Records', 'PASS', 
                        `Certificate issuance restricted to: ${issuers.join(', ') || 'configured'}`);
                }
                resolve();
            });
        });
    }

    async testDNSSEC() {
        // DNSSEC check by looking for DNSKEY records
        return new Promise((resolve) => {
            // Using DNS over HTTPS to check DNSSEC (simplified check)
            const https = require('https');
            const options = {
                hostname: 'dns.google',
                path: `/resolve?name=${this.target}&type=DNSKEY`,
                headers: { 'Accept': 'application/dns-json' }
            };

            const req = https.get(options, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        const json = JSON.parse(data);
                        if (json.AD) {
                            this.addResult('DNSSEC', 'PASS', 'DNSSEC validation successful');
                        } else if (json.Answer && json.Answer.some(a => a.type === 48)) {
                            this.addResult('DNSSEC', 'PASS', 'DNSKEY records present');
                        } else {
                            this.addResult('DNSSEC', 'WARN', 
                                'DNSSEC not enabled - DNS responses can be spoofed');
                        }
                    } catch (e) {
                        this.addResult('DNSSEC', 'INFO', 'Could not verify DNSSEC status');
                    }
                    resolve();
                });
            });

            req.on('error', () => {
                this.addResult('DNSSEC', 'INFO', 'Could not check DNSSEC');
                resolve();
            });

            req.setTimeout(5000, () => {
                this.addResult('DNSSEC', 'INFO', 'DNSSEC check timeout');
                req.destroy();
                resolve();
            });
        });
    }

    async testZoneTransfer() {
        // Zone transfer (AXFR) vulnerability check
        this.addResult('Zone Transfer (AXFR)', 'INFO', 
            'Zone transfer check requires dig/nslookup external tools');
        
        // Note: Node.js dns module doesn't support AXFR directly
        // In production, use child_process to run dig
    }

    async testReverseDNS() {
        return new Promise((resolve) => {
            dns.resolve4(this.target, (err, addresses) => {
                if (err || !addresses || addresses.length === 0) {
                    this.addResult('Reverse DNS (PTR)', 'INFO', 'No IP to check PTR');
                    resolve();
                    return;
                }

                dns.reverse(addresses[0], (err2, hostnames) => {
                    if (err2) {
                        this.addResult('Reverse DNS (PTR)', 'WARN', 
                            `No PTR record for ${addresses[0]}`);
                    } else {
                        this.addResult('Reverse DNS (PTR)', 'PASS', 
                            `${addresses[0]} → ${hostnames.join(', ')}`);
                    }
                    resolve();
                });
            });
        });
    }

    async testDNSRebinding() {
        // DNS Rebinding protection check
        return new Promise((resolve) => {
            let lastResult = null;
            let checksCount = 0;
            const maxChecks = 3;

            const checkDNS = () => {
                dns.resolve4(this.target, (err, addresses) => {
                    checksCount++;
                    
                    if (!err && addresses.length > 0) {
                        if (lastResult && addresses[0] !== lastResult) {
                            this.addResult('DNS Rebinding', 'WARN', 
                                'IP changed between lookups - potential rebinding risk');
                            resolve();
                            return;
                        }
                        lastResult = addresses[0];
                    }

                    if (checksCount < maxChecks) {
                        setTimeout(checkDNS, 100);
                    } else {
                        this.addResult('DNS Rebinding', 'PASS', 
                            'DNS responses consistent (no rebinding detected)');
                        resolve();
                    }
                });
            };

            checkDNS();
        });
    }

    addResult(test, status, details) {
        const statusEmoji = {
            'PASS': '✅',
            'FAIL': '❌',
            'WARN': '⚠️',
            'INFO': 'ℹ️',
            'ERROR': '🔴'
        };

        this.results.push({
            test,
            status,
            details,
            emoji: statusEmoji[status] || '❓'
        });

        console.log(`   ${statusEmoji[status] || '❓'} ${test}: ${details}`);
    }

    generateReport() {
        const passed = this.results.filter(r => r.status === 'PASS').length;
        const failed = this.results.filter(r => r.status === 'FAIL').length;
        const warnings = this.results.filter(r => r.status === 'WARN').length;

        console.log('\n' + '═'.repeat(50));
        console.log(`📊 DNS Security Test Summary:`);
        console.log(`   ✅ Passed: ${passed}`);
        console.log(`   ❌ Failed: ${failed}`);
        console.log(`   ⚠️ Warnings: ${warnings}`);
        console.log('═'.repeat(50));

        return {
            success: failed === 0,
            target: this.target,
            results: this.results,
            summary: { passed, failed, warnings }
        };
    }
}

module.exports = DNSSecurityTest;

// CLI execution
if (require.main === module) {
    const target = process.argv[2] || 'https://example.com';
    const test = new DNSSecurityTest();
    test.run(target).then(report => {
        process.exit(report.success ? 0 : 1);
    });
}

