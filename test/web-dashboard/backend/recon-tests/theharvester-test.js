/**
 * theHarvester OSINT Test
 * 
 * Uses theHarvester for Open Source Intelligence (OSINT) gathering
 * Collects emails, subdomains, hosts, employee names, and more
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

/**
 * Run theHarvester OSINT test
 * @param {string} targetUrl - Target URL to investigate
 * @returns {Promise<Object>} - Test results
 */
async function runTheHarvesterTest(targetUrl) {
    const startTime = Date.now();
    
    try {
        // Extract domain from URL
        const url = new URL(targetUrl);
        const domain = url.hostname;

        console.log(`🕵️ Running theHarvester OSINT on ${domain}...`);

        // Check if theHarvester is installed
        try {
            await execAsync('theHarvester --help');
        } catch (error) {
            return {
                status: 'error',
                name: 'theHarvester OSINT',
                description: 'theHarvester is not installed',
                error: 'theHarvester is not installed. Please install theHarvester to use this test.',
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime
            };
        }

        // Run theHarvester
        // -d : Domain to search
        // -b : Data source (google, bing, duckduckgo, etc.)
        // -l : Limit results
        const harvesterCommand = `theHarvester -d ${domain} -b google,bing,duckduckgo -l 100`;

        const { stdout, stderr } = await execAsync(harvesterCommand, {
            timeout: 180000, // 3 minutes timeout
            maxBuffer: 50 * 1024 * 1024 // 50MB buffer
        });

        // Parse theHarvester output
        const osintData = parseHarvesterOutput(stdout);

        // Analyze results
        const analysis = analyzeOSINTData(osintData, domain);

        const duration = Date.now() - startTime;

        return {
            status: analysis.hasIssues ? 'failed' : 'passed',
            name: 'theHarvester OSINT',
            description: 'Open Source Intelligence gathering using theHarvester',
            vulnerability_found: analysis.hasIssues,
            severity: analysis.severity,
            impact: analysis.impact,
            details: {
                domain: domain,
                emails: osintData.emails,
                hosts: osintData.hosts,
                ips: osintData.ips,
                totalEmails: osintData.emails.length,
                totalHosts: osintData.hosts.length,
                totalIPs: osintData.ips.length,
                findings: analysis.findings,
                rawOutput: stdout
            },
            remediation: analysis.remediation,
            timestamp: new Date().toISOString(),
            duration: duration
        };

    } catch (error) {
        const duration = Date.now() - startTime;

        // Check if it's a timeout
        if (error.killed) {
            return {
                status: 'error',
                name: 'theHarvester OSINT',
                description: 'Scan timed out',
                error: 'theHarvester scan timed out after 3 minutes',
                timestamp: new Date().toISOString(),
                duration: duration
            };
        }

        return {
            status: 'error',
            name: 'theHarvester OSINT',
            description: 'Error running theHarvester scan',
            error: error.message,
            timestamp: new Date().toISOString(),
            duration: duration
        };
    }
}

/**
 * Parse theHarvester output
 * @param {string} output - theHarvester output
 * @returns {Object} - Parsed OSINT data
 */
function parseHarvesterOutput(output) {
    const osintData = {
        emails: [],
        hosts: [],
        ips: []
    };

    const lines = output.split('\n');
    let currentSection = null;

    for (const line of lines) {
        const trimmed = line.trim();

        // Detect sections
        if (trimmed.includes('[*] Emails found:')) {
            currentSection = 'emails';
            continue;
        } else if (trimmed.includes('[*] Hosts found:')) {
            currentSection = 'hosts';
            continue;
        } else if (trimmed.includes('[*] IPs found:')) {
            currentSection = 'ips';
            continue;
        }

        // Parse data based on current section
        if (currentSection === 'emails' && trimmed && !trimmed.startsWith('[')) {
            osintData.emails.push(trimmed);
        } else if (currentSection === 'hosts' && trimmed && !trimmed.startsWith('[')) {
            osintData.hosts.push(trimmed);
        } else if (currentSection === 'ips' && trimmed && !trimmed.startsWith('[')) {
            osintData.ips.push(trimmed);
        }
    }

    return osintData;
}

/**
 * Analyze OSINT data for security issues
 * @param {Object} osintData - OSINT data
 * @param {string} domain - Main domain
 * @returns {Object} - Analysis results
 */
function analyzeOSINTData(osintData, domain) {
    const findings = [];
    let severity = 'info';
    let impact = 'low';
    let hasIssues = false;

    // Check for exposed emails
    if (osintData.emails.length > 0) {
        findings.push({
            type: 'exposed_emails',
            severity: 'medium',
            count: osintData.emails.length,
            emails: osintData.emails,
            issue: 'Email addresses exposed publicly',
            reason: 'Exposed emails can be used for phishing and social engineering attacks'
        });
        hasIssues = true;
        severity = 'medium';
        impact = 'medium';
    }

    // Check for large number of hosts
    if (osintData.hosts.length > 20) {
        findings.push({
            type: 'large_infrastructure',
            severity: 'info',
            count: osintData.hosts.length,
            issue: 'Large infrastructure footprint detected',
            reason: 'More hosts = larger attack surface'
        });
    }

    // Generate remediation
    let remediation = '';
    if (hasIssues) {
        remediation = 'theHarvester OSINT Remediation:\n';
        remediation += '1. Implement email obfuscation on public websites\n';
        remediation += '2. Use contact forms instead of direct email addresses\n';
        remediation += '3. Train employees on phishing awareness\n';
        remediation += '4. Monitor for data leaks and exposed information\n';
        remediation += '5. Implement DMARC, SPF, and DKIM for email security\n';
        remediation += '6. Regular OSINT audits to identify exposed data\n';
        remediation += '7. Remove unnecessary public information';
    } else {
        remediation = 'Minimal public information exposure detected. Continue monitoring.';
    }

    return {
        hasIssues,
        severity,
        impact,
        findings,
        remediation
    };
}

module.exports = runTheHarvesterTest;

