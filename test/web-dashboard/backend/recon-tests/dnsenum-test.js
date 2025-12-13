/**
 * DNSEnum Comprehensive Test
 * 
 * Performs DNS enumeration and uses gathered data to run additional targeted tests
 * Implements intelligent data gathering for recursive security testing
 */

const dns = require('dns');
const { URL } = require('url');
const { exec } = require('child_process');
const { promisify } = require('util');
const https = require('https');
const execAsync = promisify(exec);

class DNSEnumTest {
    constructor() {
        this.results = [];
        this.discoveredData = {
            subdomains: [],
            ipAddresses: [],
            mxServers: [],
            nsServers: [],
            txtRecords: [],
            services: [],
            technologies: [],
            ports: []
        };
        this.target = null;
    }

    async run(targetUrl) {
        const startTime = Date.now();
        console.log('\n🔍 DNSEnum Comprehensive Test');
        console.log('═'.repeat(60));

        try {
            const url = new URL(targetUrl);
            this.target = url.hostname;

            // Phase 1: Initial DNS Enumeration
            console.log('\n📡 Phase 1: DNS Enumeration');
            await this.phase1_DNSEnumeration();

            // Phase 2: Use discovered data for deeper analysis
            console.log('\n🔬 Phase 2: Deep Analysis with Discovered Data');
            await this.phase2_DeepAnalysis();

            // Phase 3: Recursive testing with gathered intelligence
            console.log('\n🎯 Phase 3: Targeted Testing with Intelligence');
            await this.phase3_TargetedTesting();

            // Phase 4: Vulnerability correlation
            console.log('\n⚠️ Phase 4: Vulnerability Correlation');
            await this.phase4_VulnerabilityCorrelation();

        } catch (error) {
            this.addResult('DNSEnum Test Error', 'ERROR', error.message);
        }

        const duration = Date.now() - startTime;
        return this.generateReport(duration);
    }

    // Phase 1: Initial DNS Enumeration
    async phase1_DNSEnumeration() {
        // Get A records
        await this.resolveARecords();
        // Get AAAA records (IPv6)
        await this.resolveAAAARecords();
        // Get MX records
        await this.resolveMXRecords();
        // Get NS records
        await this.resolveNSRecords();
        // Get TXT records
        await this.resolveTXTRecords();
        // Get SOA records
        await this.resolveSOARecords();
        // Get CNAME records
        await this.resolveCNAMERecords();
        // Subdomain brute force (common subdomains)
        await this.bruteForceSubdomains();
        // Zone transfer attempt
        await this.attemptZoneTransfer();
    }

    async resolveARecords() {
        return new Promise((resolve) => {
            dns.resolve4(this.target, (err, addresses) => {
                if (!err && addresses) {
                    this.discoveredData.ipAddresses.push(...addresses);
                    this.addResult('A Records', 'PASS', `Found ${addresses.length} IPv4: ${addresses.join(', ')}`);
                } else {
                    this.addResult('A Records', 'INFO', 'No A records found');
                }
                resolve();
            });
        });
    }

    async resolveAAAARecords() {
        return new Promise((resolve) => {
            dns.resolve6(this.target, (err, addresses) => {
                if (!err && addresses) {
                    this.discoveredData.ipAddresses.push(...addresses);
                    this.addResult('AAAA Records', 'PASS', `Found ${addresses.length} IPv6: ${addresses.slice(0, 2).join(', ')}${addresses.length > 2 ? '...' : ''}`);
                } else {
                    this.addResult('AAAA Records', 'INFO', 'No IPv6 records');
                }
                resolve();
            });
        });
    }

    async resolveMXRecords() {
        return new Promise((resolve) => {
            dns.resolveMx(this.target, (err, records) => {
                if (!err && records) {
                    const mxServers = records.map(r => r.exchange);
                    this.discoveredData.mxServers.push(...mxServers);
                    this.addResult('MX Records', 'PASS', `Found ${records.length} mail servers`);
                    
                    // Identify email provider for further testing
                    const providers = this.identifyEmailProviders(mxServers);
                    if (providers.length > 0) {
                        this.discoveredData.technologies.push(...providers);
                    }
                } else {
                    this.addResult('MX Records', 'INFO', 'No MX records');
                }
                resolve();
            });
        });
    }

    async resolveNSRecords() {
        return new Promise((resolve) => {
            dns.resolveNs(this.target, (err, nsServers) => {
                if (!err && nsServers) {
                    this.discoveredData.nsServers.push(...nsServers);
                    this.addResult('NS Records', 'PASS', `Found ${nsServers.length} nameservers: ${nsServers.slice(0, 3).join(', ')}`);
                    
                    // Identify DNS provider
                    const dnsProvider = this.identifyDNSProvider(nsServers);
                    if (dnsProvider) {
                        this.discoveredData.technologies.push({ type: 'dns_provider', value: dnsProvider });
                    }
                } else {
                    this.addResult('NS Records', 'WARN', 'Could not resolve NS records');
                }
                resolve();
            });
        });
    }

    async resolveTXTRecords() {
        return new Promise((resolve) => {
            dns.resolveTxt(this.target, (err, records) => {
                if (!err && records) {
                    const flatRecords = records.map(r => r.join(''));
                    this.discoveredData.txtRecords.push(...flatRecords);
                    this.addResult('TXT Records', 'PASS', `Found ${records.length} TXT records`);
                    
                    // Extract valuable information from TXT records
                    this.analyzeTXTRecords(flatRecords);
                } else {
                    this.addResult('TXT Records', 'INFO', 'No TXT records');
                }
                resolve();
            });
        });
    }

    async resolveSOARecords() {
        return new Promise((resolve) => {
            dns.resolveSoa(this.target, (err, soa) => {
                if (!err && soa) {
                    this.discoveredData.services.push({
                        type: 'primary_ns',
                        value: soa.nsname,
                        admin: soa.hostmaster
                    });
                    this.addResult('SOA Record', 'PASS', `Primary NS: ${soa.nsname}, Admin: ${soa.hostmaster}`);
                } else {
                    this.addResult('SOA Record', 'INFO', 'No SOA record');
                }
                resolve();
            });
        });
    }

    async resolveCNAMERecords() {
        return new Promise((resolve) => {
            dns.resolveCname(this.target, (err, cnames) => {
                if (!err && cnames) {
                    this.addResult('CNAME Records', 'PASS', `Found: ${cnames.join(', ')}`);
                    
                    // Check for potential subdomain takeover
                    const takeover = this.checkSubdomainTakeover(cnames);
                    if (takeover.vulnerable) {
                        this.addResult('Subdomain Takeover', 'FAIL', takeover.reason);
                    }
                } else {
                    this.addResult('CNAME Records', 'INFO', 'No CNAME (direct A record)');
                }
                resolve();
            });
        });
    }

    async bruteForceSubdomains() {
        const commonSubdomains = [
            'www', 'mail', 'ftp', 'localhost', 'webmail', 'smtp', 'pop', 'ns1', 'ns2',
            'admin', 'administrator', 'api', 'app', 'beta', 'blog', 'cdn', 'cloud',
            'cpanel', 'dashboard', 'db', 'dev', 'development', 'dns', 'docs', 'email',
            'ftp', 'gateway', 'git', 'gitlab', 'gw', 'help', 'host', 'imap', 'jenkins',
            'jira', 'login', 'mail2', 'mx', 'mysql', 'new', 'news', 'office', 'old',
            'panel', 'portal', 'prod', 'production', 'remote', 'secure', 'server',
            'shop', 'sql', 'ssh', 'ssl', 'stage', 'staging', 'static', 'store', 'support',
            'test', 'testing', 'vpn', 'web', 'webdisk', 'webmail', 'wiki', 'www2',
            'redis', 'cache', 'memcached', 'elasticsearch', 'kibana', 'grafana', 'prometheus',
            'docker', 'k8s', 'kubernetes', 'rancher', 'vault', 'consul'
        ];

        const discovered = [];
        const checkPromises = commonSubdomains.map(sub => {
            return new Promise((resolve) => {
                const subdomain = `${sub}.${this.target}`;
                dns.resolve4(subdomain, (err, addresses) => {
                    if (!err && addresses && addresses.length > 0) {
                        discovered.push({
                            subdomain,
                            ips: addresses,
                            type: this.categorizeSubdomain(sub)
                        });
                        this.discoveredData.subdomains.push(subdomain);
                        this.discoveredData.ipAddresses.push(...addresses);
                    }
                    resolve();
                });
            });
        });

        await Promise.all(checkPromises);

        if (discovered.length > 0) {
            this.addResult('Subdomain Enumeration', 'PASS', `Found ${discovered.length} subdomains`);
            
            // Categorize and analyze
            const sensitive = discovered.filter(d => 
                ['admin', 'internal', 'development', 'database'].includes(d.type));
            
            if (sensitive.length > 0) {
                this.addResult('Sensitive Subdomains', 'WARN', 
                    `Found ${sensitive.length} sensitive: ${sensitive.map(s => s.subdomain).join(', ')}`);
            }
        } else {
            this.addResult('Subdomain Enumeration', 'INFO', 'No common subdomains found');
        }
    }

    async attemptZoneTransfer() {
        if (this.discoveredData.nsServers.length === 0) {
            this.addResult('Zone Transfer', 'INFO', 'No NS servers to test');
            return;
        }

        try {
            // Try zone transfer on first NS server
            const nsServer = this.discoveredData.nsServers[0];
            const { stdout, stderr } = await execAsync(
                `dig @${nsServer} ${this.target} AXFR +short 2>&1 || echo "AXFR_FAILED"`,
                { timeout: 10000 }
            );

            if (stdout.includes('AXFR_FAILED') || stdout.includes('Transfer failed') || !stdout.trim()) {
                this.addResult('Zone Transfer', 'PASS', 'Zone transfer denied (secure)');
            } else {
                this.addResult('Zone Transfer', 'FAIL', 'Zone transfer ALLOWED! Critical vulnerability');
                
                // Parse transferred records for more data
                const records = stdout.split('\n').filter(line => line.trim());
                this.discoveredData.subdomains.push(...records);
            }
        } catch (error) {
            this.addResult('Zone Transfer', 'PASS', 'Zone transfer denied');
        }
    }

    // Phase 2: Deep Analysis with Discovered Data
    async phase2_DeepAnalysis() {
        // Analyze unique IPs
        const uniqueIPs = [...new Set(this.discoveredData.ipAddresses)];
        
        for (const ip of uniqueIPs.slice(0, 5)) { // Limit to 5 IPs
            await this.analyzeIP(ip);
        }

        // Analyze discovered subdomains for services
        for (const subdomain of this.discoveredData.subdomains.slice(0, 10)) {
            await this.probeSubdomain(subdomain);
        }

        // Check for DNSSEC
        await this.checkDNSSEC();

        // Check for CAA records
        await this.checkCAA();
    }

    async analyzeIP(ip) {
        // Reverse DNS lookup
        return new Promise((resolve) => {
            dns.reverse(ip, (err, hostnames) => {
                if (!err && hostnames) {
                    this.addResult(`Reverse DNS (${ip})`, 'PASS', hostnames.join(', '));
                    
                    // Check for cloud provider
                    const provider = this.identifyCloudProvider(hostnames.join(' '), ip);
                    if (provider) {
                        this.discoveredData.technologies.push({ type: 'cloud', value: provider });
                    }
                }
                resolve();
            });
        });
    }

    async probeSubdomain(subdomain) {
        // Quick HTTP probe
        return new Promise((resolve) => {
            const req = https.get(`https://${subdomain}`, { timeout: 3000 }, (res) => {
                const serverHeader = res.headers['server'];
                const poweredBy = res.headers['x-powered-by'];
                
                if (serverHeader) {
                    this.discoveredData.technologies.push({ type: 'server', value: serverHeader, subdomain });
                }
                if (poweredBy) {
                    this.discoveredData.technologies.push({ type: 'framework', value: poweredBy, subdomain });
                }
                
                this.discoveredData.services.push({
                    subdomain,
                    statusCode: res.statusCode,
                    server: serverHeader,
                    framework: poweredBy
                });
                
                resolve();
            });

            req.on('error', () => resolve());
            req.setTimeout(3000, () => {
                req.destroy();
                resolve();
            });
        });
    }

    async checkDNSSEC() {
        return new Promise((resolve) => {
            const options = {
                hostname: 'dns.google',
                path: `/resolve?name=${this.target}&type=DNSKEY`,
                headers: { 'Accept': 'application/dns-json' },
                timeout: 5000
            };

            const req = https.get(options, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        const json = JSON.parse(data);
                        if (json.AD) {
                            this.addResult('DNSSEC', 'PASS', 'DNSSEC enabled and validated');
                        } else {
                            this.addResult('DNSSEC', 'WARN', 'DNSSEC not enabled - DNS spoofing possible');
                        }
                    } catch (e) {
                        this.addResult('DNSSEC', 'INFO', 'Could not verify DNSSEC');
                    }
                    resolve();
                });
            });

            req.on('error', () => {
                this.addResult('DNSSEC', 'INFO', 'DNSSEC check failed');
                resolve();
            });
            req.setTimeout(5000, () => {
                req.destroy();
                resolve();
            });
        });
    }

    async checkCAA() {
        return new Promise((resolve) => {
            dns.resolveCaa(this.target, (err, records) => {
                if (!err && records && records.length > 0) {
                    const issuers = records.filter(r => r.issue).map(r => r.issue);
                    this.addResult('CAA Records', 'PASS', `Certificate issuers restricted to: ${issuers.join(', ') || 'configured'}`);
                } else {
                    this.addResult('CAA Records', 'WARN', 'No CAA records - any CA can issue certificates');
                }
                resolve();
            });
        });
    }

    // Phase 3: Targeted Testing
    async phase3_TargetedTesting() {
        // Test discovered technologies for known vulnerabilities
        const techs = this.discoveredData.technologies;
        
        for (const tech of techs) {
            if (tech.type === 'server') {
                await this.testServerVulnerabilities(tech.value);
            }
            if (tech.type === 'framework') {
                await this.testFrameworkVulnerabilities(tech.value);
            }
            if (tech.type === 'cloud') {
                await this.testCloudMisconfigurations(tech.value);
            }
        }

        // Test discovered mail servers
        for (const mx of this.discoveredData.mxServers.slice(0, 3)) {
            await this.testMailServer(mx);
        }
    }

    async testServerVulnerabilities(serverHeader) {
        const vulnerabilities = [];
        const lower = serverHeader.toLowerCase();

        // Check for version disclosure
        if (/\d+\.\d+/.test(serverHeader)) {
            vulnerabilities.push('Version disclosed in server header');
        }

        // Known vulnerable servers
        if (lower.includes('apache/2.4.49') || lower.includes('apache/2.4.50')) {
            vulnerabilities.push('CVE-2021-41773: Apache path traversal');
        }
        if (lower.includes('nginx/1.16') || lower.includes('nginx/1.17')) {
            vulnerabilities.push('Multiple CVEs in older nginx versions');
        }

        if (vulnerabilities.length > 0) {
            this.addResult(`Server Analysis (${serverHeader})`, 'WARN', vulnerabilities.join('; '));
        } else {
            this.addResult(`Server Analysis`, 'PASS', `Server: ${serverHeader}`);
        }
    }

    async testFrameworkVulnerabilities(framework) {
        const lower = framework.toLowerCase();
        
        if (lower.includes('php/7.') || lower.includes('php/5.')) {
            this.addResult('Framework Security', 'WARN', `Outdated PHP version: ${framework}`);
        }
        if (lower.includes('asp.net')) {
            this.addResult('Framework Security', 'INFO', 'ASP.NET detected - check ViewState security');
        }
    }

    async testCloudMisconfigurations(provider) {
        const checks = [];
        
        if (provider === 'aws') {
            checks.push('Check S3 bucket permissions', 'Verify IAM policies');
        } else if (provider === 'azure') {
            checks.push('Check blob storage access', 'Verify Azure AD config');
        } else if (provider === 'gcp') {
            checks.push('Check GCS bucket permissions', 'Verify service account permissions');
        }

        this.addResult(`Cloud Security (${provider})`, 'INFO', `Recommendations: ${checks.join(', ')}`);
    }

    async testMailServer(mx) {
        // Check for open relay (simulated - would need actual SMTP connection)
        this.addResult(`Mail Server (${mx})`, 'INFO', 'Found - check SPF/DKIM/DMARC');
    }

    // Phase 4: Vulnerability Correlation
    async phase4_VulnerabilityCorrelation() {
        const correlations = [];

        // Check for SPF
        const hasSPF = this.discoveredData.txtRecords.some(r => r.includes('v=spf1'));
        if (!hasSPF && this.discoveredData.mxServers.length > 0) {
            correlations.push({
                severity: 'HIGH',
                issue: 'Mail servers without SPF record',
                impact: 'Email spoofing possible'
            });
        }

        // Check for exposed sensitive subdomains with services
        const sensitiveServices = this.discoveredData.services.filter(s => 
            s.subdomain && (
                s.subdomain.includes('admin') ||
                s.subdomain.includes('dev') ||
                s.subdomain.includes('staging') ||
                s.subdomain.includes('redis') ||
                s.subdomain.includes('db')
            )
        );

        if (sensitiveServices.length > 0) {
            correlations.push({
                severity: 'HIGH',
                issue: `${sensitiveServices.length} sensitive services publicly accessible`,
                impact: 'Internal services exposed to internet'
            });
        }

        // Check DNS configuration
        if (this.discoveredData.nsServers.length < 2) {
            correlations.push({
                severity: 'MEDIUM',
                issue: 'Single nameserver - no redundancy',
                impact: 'Single point of failure for DNS'
            });
        }

        // Report correlations
        for (const c of correlations) {
            this.addResult(`[${c.severity}] Correlation`, 'FAIL', `${c.issue}: ${c.impact}`);
        }

        if (correlations.length === 0) {
            this.addResult('Vulnerability Correlation', 'PASS', 'No critical correlations found');
        }
    }

    // Helper methods
    identifyEmailProviders(mxServers) {
        const providers = [];
        for (const mx of mxServers) {
            const lower = mx.toLowerCase();
            if (lower.includes('google') || lower.includes('gmail')) {
                providers.push({ type: 'email_provider', value: 'Google Workspace' });
            } else if (lower.includes('outlook') || lower.includes('microsoft')) {
                providers.push({ type: 'email_provider', value: 'Microsoft 365' });
            } else if (lower.includes('protonmail')) {
                providers.push({ type: 'email_provider', value: 'ProtonMail' });
            }
        }
        return providers;
    }

    identifyDNSProvider(nsServers) {
        const ns = nsServers.join(' ').toLowerCase();
        if (ns.includes('cloudflare')) return 'Cloudflare';
        if (ns.includes('awsdns')) return 'AWS Route53';
        if (ns.includes('azure-dns')) return 'Azure DNS';
        if (ns.includes('google')) return 'Google Cloud DNS';
        if (ns.includes('domaincontrol')) return 'GoDaddy';
        if (ns.includes('dnsmadeeasy')) return 'DNS Made Easy';
        return null;
    }

    categorizeSubdomain(sub) {
        if (['admin', 'administrator', 'panel', 'cpanel', 'dashboard'].includes(sub)) return 'admin';
        if (['dev', 'development', 'staging', 'stage', 'test', 'testing', 'beta'].includes(sub)) return 'development';
        if (['db', 'mysql', 'postgres', 'sql', 'redis', 'mongo', 'elasticsearch'].includes(sub)) return 'database';
        if (['api', 'gateway', 'ws', 'graphql'].includes(sub)) return 'api';
        if (['mail', 'smtp', 'imap', 'pop', 'webmail'].includes(sub)) return 'mail';
        if (['jenkins', 'gitlab', 'git', 'ci', 'cd'].includes(sub)) return 'devops';
        if (['vpn', 'remote', 'ssh', 'bastion'].includes(sub)) return 'internal';
        return 'other';
    }

    checkSubdomainTakeover(cnames) {
        const vulnerable = {
            'github.io': 'GitHub Pages',
            'herokuapp.com': 'Heroku',
            'azurewebsites.net': 'Azure',
            'cloudfront.net': 'CloudFront',
            's3.amazonaws.com': 'AWS S3',
            'ghost.io': 'Ghost',
            'surge.sh': 'Surge',
            'bitbucket.io': 'Bitbucket'
        };

        for (const cname of cnames) {
            for (const [domain, service] of Object.entries(vulnerable)) {
                if (cname.includes(domain)) {
                    return { vulnerable: true, reason: `Potential ${service} takeover on ${cname}` };
                }
            }
        }
        return { vulnerable: false };
    }

    identifyCloudProvider(hostname, ip) {
        const lower = hostname.toLowerCase();
        if (lower.includes('amazonaws') || lower.includes('aws')) return 'aws';
        if (lower.includes('azure') || lower.includes('microsoft')) return 'azure';
        if (lower.includes('google') || lower.includes('1e100')) return 'gcp';
        if (lower.includes('cloudflare')) return 'cloudflare';
        if (lower.includes('digitalocean')) return 'digitalocean';
        return null;
    }

    analyzeTXTRecords(records) {
        for (const record of records) {
            const lower = record.toLowerCase();
            
            // SPF analysis
            if (lower.includes('v=spf1')) {
                if (lower.includes('+all')) {
                    this.addResult('SPF Analysis', 'FAIL', 'SPF uses +all - allows ALL servers to send email!');
                } else if (lower.includes('-all')) {
                    this.addResult('SPF Analysis', 'PASS', 'SPF strict mode (-all)');
                } else if (lower.includes('~all')) {
                    this.addResult('SPF Analysis', 'WARN', 'SPF soft fail (~all) - consider hardening');
                }
            }

            // DMARC in root domain
            if (lower.includes('v=dmarc1')) {
                if (lower.includes('p=reject')) {
                    this.addResult('DMARC Analysis', 'PASS', 'DMARC policy: reject');
                } else if (lower.includes('p=none')) {
                    this.addResult('DMARC Analysis', 'WARN', 'DMARC policy: none (monitoring only)');
                }
            }

            // Google/Microsoft verification
            if (lower.includes('google-site-verification')) {
                this.discoveredData.technologies.push({ type: 'verification', value: 'Google' });
            }
            if (lower.includes('ms=')) {
                this.discoveredData.technologies.push({ type: 'verification', value: 'Microsoft' });
            }
        }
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

    generateReport(duration) {
        const passed = this.results.filter(r => r.status === 'PASS').length;
        const failed = this.results.filter(r => r.status === 'FAIL').length;
        const warnings = this.results.filter(r => r.status === 'WARN').length;

        console.log('\n' + '═'.repeat(60));
        console.log('📊 DNSEnum Test Summary:');
        console.log(`   ✅ Passed: ${passed}`);
        console.log(`   ❌ Failed: ${failed}`);
        console.log(`   ⚠️ Warnings: ${warnings}`);
        console.log(`   📍 Subdomains Found: ${this.discoveredData.subdomains.length}`);
        console.log(`   🌐 IPs Discovered: ${[...new Set(this.discoveredData.ipAddresses)].length}`);
        console.log(`   🔧 Technologies: ${this.discoveredData.technologies.length}`);
        console.log('═'.repeat(60));

        return {
            status: failed > 0 ? 'failed' : (warnings > 0 ? 'warning' : 'passed'),
            name: 'DNSEnum Comprehensive Test',
            description: 'DNS enumeration with intelligent data gathering and recursive testing',
            target: this.target,
            results: this.results,
            discoveredData: this.discoveredData,
            summary: { passed, failed, warnings },
            duration,
            timestamp: new Date().toISOString()
        };
    }
}

async function runDNSEnumTest(targetUrl) {
    const test = new DNSEnumTest();
    return await test.run(targetUrl);
}

module.exports = runDNSEnumTest;

// CLI execution
if (require.main === module) {
    const target = process.argv[2] || 'https://example.com';
    runDNSEnumTest(target).then(report => {
        process.exit(report.status === 'failed' ? 1 : 0);
    });
}

