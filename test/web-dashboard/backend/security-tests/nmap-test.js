/**
 * Nmap Port Scan Test
 * 
 * Scans target for open ports and services
 * Uses nmap for comprehensive port scanning
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

/**
 * Run Nmap port scan test
 * @param {string} targetUrl - Target URL to scan
 * @returns {Promise<Object>} - Test results
 */
async function runNmapTest(targetUrl) {
    const startTime = Date.now();
    
    try {
        // Extract hostname from URL
        const url = new URL(targetUrl);
        const hostname = url.hostname;
        const port = url.port || (url.protocol === 'https:' ? 443 : 80);

        console.log(`🔍 Running Nmap Port Scan on ${hostname}...`);

        // Check if nmap is installed
        try {
            await execAsync('nmap --version');
        } catch (error) {
            return {
                status: 'error',
                name: 'Nmap Port Scan',
                description: 'Nmap is not installed',
                error: 'Nmap is not installed. Please install nmap to use this test.',
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime
            };
        }

        // Run nmap scan
        // -p- : Scan all ports (1-65535)
        // -T4 : Aggressive timing (faster)
        // -sV : Version detection
        // -sC : Default scripts
        // --open : Show only open ports
        // For quick scan, we'll scan common ports only
        const nmapCommand = `nmap -p ${port},21,22,23,25,53,80,110,143,443,445,3306,3389,5432,8080,8443 -T4 -sV --open ${hostname}`;

        const { stdout, stderr } = await execAsync(nmapCommand, {
            timeout: 60000, // 60 seconds timeout
            maxBuffer: 10 * 1024 * 1024 // 10MB buffer
        });

        // Parse nmap output
        const openPorts = parseNmapOutput(stdout);

        // Analyze results
        const analysis = analyzePortScan(openPorts, port);

        const duration = Date.now() - startTime;

        return {
            status: analysis.hasIssues ? 'failed' : 'passed',
            name: 'Nmap Port Scan',
            description: 'Comprehensive port scanning to identify open ports and services',
            vulnerability_found: analysis.hasIssues,
            severity: analysis.severity,
            impact: analysis.impact,
            details: {
                target: hostname,
                targetPort: port,
                openPorts: openPorts,
                totalOpenPorts: openPorts.length,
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
                name: 'Nmap Port Scan',
                description: 'Scan timed out',
                error: 'Nmap scan timed out after 60 seconds',
                timestamp: new Date().toISOString(),
                duration: duration
            };
        }

        return {
            status: 'error',
            name: 'Nmap Port Scan',
            description: 'Error running Nmap scan',
            error: error.message,
            timestamp: new Date().toISOString(),
            duration: duration
        };
    }
}

/**
 * Parse nmap output to extract open ports
 * @param {string} output - Nmap output
 * @returns {Array} - Array of open ports with details
 */
function parseNmapOutput(output) {
    const openPorts = [];
    const lines = output.split('\n');

    for (const line of lines) {
        // Match lines like: "80/tcp   open  http    nginx 1.18.0"
        const match = line.match(/^(\d+)\/(tcp|udp)\s+open\s+(\S+)\s*(.*)?$/);
        
        if (match) {
            openPorts.push({
                port: parseInt(match[1]),
                protocol: match[2],
                service: match[3],
                version: match[4] ? match[4].trim() : 'unknown'
            });
        }
    }

    return openPorts;
}

/**
 * Analyze port scan results
 * @param {Array} openPorts - Array of open ports
 * @param {number} targetPort - The target port we're testing
 * @returns {Object} - Analysis results
 */
function analyzePortScan(openPorts, targetPort) {
    const findings = [];
    let severity = 'info';
    let impact = 'low';
    let hasIssues = false;

    // Check for dangerous ports
    const dangerousPorts = [
        { port: 21, name: 'FTP', reason: 'Unencrypted file transfer' },
        { port: 23, name: 'Telnet', reason: 'Unencrypted remote access' },
        { port: 3306, name: 'MySQL', reason: 'Database exposed to internet' },
        { port: 5432, name: 'PostgreSQL', reason: 'Database exposed to internet' },
        { port: 3389, name: 'RDP', reason: 'Remote desktop exposed to internet' },
        { port: 445, name: 'SMB', reason: 'File sharing exposed to internet' }
    ];

    for (const openPort of openPorts) {
        const dangerous = dangerousPorts.find(d => d.port === openPort.port);
        
        if (dangerous) {
            findings.push({
                type: 'dangerous_port',
                port: openPort.port,
                service: openPort.service,
                version: openPort.version,
                issue: `${dangerous.name} port is open`,
                reason: dangerous.reason,
                severity: 'high'
            });
            hasIssues = true;
            severity = 'high';
            impact = 'high';
        }
    }

    // Check for too many open ports
    if (openPorts.length > 10) {
        findings.push({
            type: 'excessive_ports',
            count: openPorts.length,
            issue: 'Too many open ports detected',
            reason: 'Large attack surface - more ports = more potential vulnerabilities',
            severity: 'medium'
        });
        hasIssues = true;
        if (severity === 'info') {
            severity = 'medium';
            impact = 'medium';
        }
    }

    // Check for outdated services (if version info available)
    for (const openPort of openPorts) {
        if (openPort.version && openPort.version !== 'unknown') {
            // This is a simplified check - in production, you'd check against a CVE database
            if (openPort.version.includes('1.0') || openPort.version.includes('2.0')) {
                findings.push({
                    type: 'outdated_service',
                    port: openPort.port,
                    service: openPort.service,
                    version: openPort.version,
                    issue: 'Potentially outdated service version',
                    reason: 'Old versions may have known vulnerabilities',
                    severity: 'medium'
                });
                hasIssues = true;
                if (severity === 'info') {
                    severity = 'medium';
                    impact = 'medium';
                }
            }
        }
    }

    // Generate remediation advice
    let remediation = '';
    if (hasIssues) {
        remediation = 'Port Scan Remediation:\n';
        remediation += '1. Close unnecessary ports using firewall rules\n';
        remediation += '2. Disable unused services\n';
        remediation += '3. Update all services to latest versions\n';
        remediation += '4. Use VPN for administrative access instead of exposing ports\n';
        remediation += '5. Implement port knocking for sensitive services\n';
        remediation += '6. Regular security audits and port scans';
    } else {
        remediation = 'Port configuration looks good. Continue monitoring and regular scans.';
    }

    return {
        hasIssues,
        severity,
        impact,
        findings,
        remediation
    };
}

module.exports = runNmapTest;

