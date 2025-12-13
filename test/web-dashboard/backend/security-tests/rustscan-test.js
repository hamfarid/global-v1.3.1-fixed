/**
 * RustScan Fast Port Scan Test
 * 
 * Ultra-fast port scanner using RustScan
 * Much faster than Nmap for initial port discovery
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

/**
 * Run RustScan fast port scan test
 * @param {string} targetUrl - Target URL to scan
 * @returns {Promise<Object>} - Test results
 */
async function runRustScanTest(targetUrl) {
    const startTime = Date.now();
    
    try {
        // Extract hostname from URL
        const url = new URL(targetUrl);
        const hostname = url.hostname;
        const port = url.port || (url.protocol === 'https:' ? 443 : 80);

        console.log(`⚡ Running RustScan Fast Port Scan on ${hostname}...`);

        // Check if rustscan is installed
        try {
            await execAsync('rustscan --version');
        } catch (error) {
            return {
                status: 'error',
                name: 'RustScan Fast Port Scan',
                description: 'RustScan is not installed',
                error: 'RustScan is not installed. Please install rustscan to use this test.',
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime
            };
        }

        // Run rustscan
        // -a : Address to scan
        // --ulimit : Ulimit (number of sockets)
        // -b : Batch size
        // --timeout : Timeout in milliseconds
        // -- : Pass to nmap for service detection
        const rustscanCommand = `rustscan -a ${hostname} --ulimit 5000 -b 1000 --timeout 1500 -- -sV`;

        const { stdout, stderr } = await execAsync(rustscanCommand, {
            timeout: 60000, // 60 seconds timeout
            maxBuffer: 10 * 1024 * 1024 // 10MB buffer
        });

        // Parse rustscan output
        const openPorts = parseRustScanOutput(stdout);

        // Analyze results
        const analysis = analyzePortScan(openPorts, port);

        const duration = Date.now() - startTime;

        return {
            status: analysis.hasIssues ? 'failed' : 'passed',
            name: 'RustScan Fast Port Scan',
            description: 'Ultra-fast port scanning for quick reconnaissance',
            vulnerability_found: analysis.hasIssues,
            severity: analysis.severity,
            impact: analysis.impact,
            details: {
                target: hostname,
                targetPort: port,
                openPorts: openPorts,
                totalOpenPorts: openPorts.length,
                findings: analysis.findings,
                scanSpeed: `${duration}ms`,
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
                name: 'RustScan Fast Port Scan',
                description: 'Scan timed out',
                error: 'RustScan scan timed out after 60 seconds',
                timestamp: new Date().toISOString(),
                duration: duration
            };
        }

        return {
            status: 'error',
            name: 'RustScan Fast Port Scan',
            description: 'Error running RustScan scan',
            error: error.message,
            timestamp: new Date().toISOString(),
            duration: duration
        };
    }
}

/**
 * Parse rustscan output to extract open ports
 * @param {string} output - RustScan output
 * @returns {Array} - Array of open ports with details
 */
function parseRustScanOutput(output) {
    const openPorts = [];
    const lines = output.split('\n');

    for (const line of lines) {
        // Match lines like: "Open 192.168.1.1:80"
        const openMatch = line.match(/Open\s+[\d.]+:(\d+)/);
        if (openMatch) {
            openPorts.push({
                port: parseInt(openMatch[1]),
                protocol: 'tcp',
                service: 'unknown',
                version: 'unknown'
            });
        }

        // Match nmap service detection lines: "80/tcp   open  http    nginx 1.18.0"
        const nmapMatch = line.match(/^(\d+)\/(tcp|udp)\s+open\s+(\S+)\s*(.*)?$/);
        if (nmapMatch) {
            const portNum = parseInt(nmapMatch[1]);
            const existingPort = openPorts.find(p => p.port === portNum);
            
            if (existingPort) {
                existingPort.service = nmapMatch[3];
                existingPort.version = nmapMatch[4] ? nmapMatch[4].trim() : 'unknown';
            } else {
                openPorts.push({
                    port: portNum,
                    protocol: nmapMatch[2],
                    service: nmapMatch[3],
                    version: nmapMatch[4] ? nmapMatch[4].trim() : 'unknown'
                });
            }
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
        { port: 21, name: 'FTP', reason: 'Unencrypted file transfer', severity: 'high' },
        { port: 23, name: 'Telnet', reason: 'Unencrypted remote access', severity: 'critical' },
        { port: 3306, name: 'MySQL', reason: 'Database exposed to internet', severity: 'high' },
        { port: 5432, name: 'PostgreSQL', reason: 'Database exposed to internet', severity: 'high' },
        { port: 3389, name: 'RDP', reason: 'Remote desktop exposed to internet', severity: 'high' },
        { port: 445, name: 'SMB', reason: 'File sharing exposed to internet', severity: 'high' },
        { port: 22, name: 'SSH', reason: 'SSH exposed - ensure strong auth', severity: 'medium' }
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
                severity: dangerous.severity
            });
            hasIssues = true;
            
            if (dangerous.severity === 'critical' || severity === 'info') {
                severity = dangerous.severity;
                impact = dangerous.severity === 'critical' ? 'high' : 'medium';
            }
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

    // Generate remediation advice
    let remediation = '';
    if (hasIssues) {
        remediation = 'RustScan Port Scan Remediation:\n';
        remediation += '1. Close unnecessary ports using firewall rules\n';
        remediation += '2. Disable unused services\n';
        remediation += '3. Use VPN for administrative access\n';
        remediation += '4. Implement port knocking for sensitive services\n';
        remediation += '5. Regular security audits and port scans\n';
        remediation += '6. Update all services to latest versions';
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

module.exports = runRustScanTest;

