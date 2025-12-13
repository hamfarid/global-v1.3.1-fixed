/**
 * Nikto Web Server Scan Test
 * 
 * Scans web server for known vulnerabilities and misconfigurations
 * Uses nikto for comprehensive web server security testing
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

/**
 * Run Nikto web server scan test
 * @param {string} targetUrl - Target URL to scan
 * @returns {Promise<Object>} - Test results
 */
async function runNiktoTest(targetUrl) {
    const startTime = Date.now();
    
    try {
        console.log(`🔍 Running Nikto Web Server Scan on ${targetUrl}...`);

        // Check if nikto is installed
        try {
            await execAsync('nikto -Version');
        } catch (error) {
            return {
                status: 'error',
                name: 'Nikto Web Server Scan',
                description: 'Nikto is not installed',
                error: 'Nikto is not installed. Please install nikto to use this test.',
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime
            };
        }

        // Run nikto scan
        // -h : Host to scan
        // -Tuning 1234567890abc : All tests
        // -Format txt : Output format
        // -timeout 10 : Timeout per request
        // -maxtime 120 : Maximum scan time (2 minutes)
        const niktoCommand = `nikto -h ${targetUrl} -Tuning 123456789abc -Format txt -timeout 10 -maxtime 120`;

        const { stdout, stderr } = await execAsync(niktoCommand, {
            timeout: 180000, // 3 minutes timeout
            maxBuffer: 10 * 1024 * 1024 // 10MB buffer
        });

        // Parse nikto output
        const findings = parseNiktoOutput(stdout);

        // Analyze results
        const analysis = analyzeNiktoResults(findings);

        const duration = Date.now() - startTime;

        return {
            status: analysis.hasIssues ? 'failed' : 'passed',
            name: 'Nikto Web Server Scan',
            description: 'Comprehensive web server vulnerability scanning',
            vulnerability_found: analysis.hasIssues,
            severity: analysis.severity,
            impact: analysis.impact,
            details: {
                target: targetUrl,
                findings: findings,
                totalFindings: findings.length,
                criticalCount: findings.filter(f => f.severity === 'critical').length,
                highCount: findings.filter(f => f.severity === 'high').length,
                mediumCount: findings.filter(f => f.severity === 'medium').length,
                lowCount: findings.filter(f => f.severity === 'low').length,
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
                name: 'Nikto Web Server Scan',
                description: 'Scan timed out',
                error: 'Nikto scan timed out after 3 minutes',
                timestamp: new Date().toISOString(),
                duration: duration
            };
        }

        return {
            status: 'error',
            name: 'Nikto Web Server Scan',
            description: 'Error running Nikto scan',
            error: error.message,
            timestamp: new Date().toISOString(),
            duration: duration
        };
    }
}

/**
 * Parse nikto output to extract findings
 * @param {string} output - Nikto output
 * @returns {Array} - Array of findings
 */
function parseNiktoOutput(output) {
    const findings = [];
    const lines = output.split('\n');

    for (const line of lines) {
        // Match lines that start with + (findings)
        if (line.trim().startsWith('+')) {
            const finding = line.trim().substring(1).trim();
            
            // Skip informational lines
            if (finding.startsWith('Target IP:') || 
                finding.startsWith('Target Hostname:') ||
                finding.startsWith('Target Port:') ||
                finding.startsWith('Start Time:') ||
                finding.startsWith('Server:') ||
                finding.startsWith('End Time:')) {
                continue;
            }

            // Categorize finding
            const categorized = categorizeFinding(finding);
            if (categorized) {
                findings.push(categorized);
            }
        }
    }

    return findings;
}

/**
 * Categorize a finding by severity
 * @param {string} finding - Finding text
 * @returns {Object|null} - Categorized finding
 */
function categorizeFinding(finding) {
    // Critical vulnerabilities
    const criticalPatterns = [
        /SQL injection/i,
        /Remote Code Execution/i,
        /RCE/i,
        /arbitrary file/i,
        /shell/i
    ];

    // High severity
    const highPatterns = [
        /XSS/i,
        /Cross-Site Scripting/i,
        /authentication bypass/i,
        /directory traversal/i,
        /file inclusion/i,
        /CSRF/i
    ];

    // Medium severity
    const mediumPatterns = [
        /outdated/i,
        /vulnerable/i,
        /misconfiguration/i,
        /information disclosure/i,
        /missing header/i
    ];

    let severity = 'low';
    let category = 'info';

    if (criticalPatterns.some(pattern => pattern.test(finding))) {
        severity = 'critical';
        category = 'vulnerability';
    } else if (highPatterns.some(pattern => pattern.test(finding))) {
        severity = 'high';
        category = 'vulnerability';
    } else if (mediumPatterns.some(pattern => pattern.test(finding))) {
        severity = 'medium';
        category = 'misconfiguration';
    }

    return {
        description: finding,
        severity: severity,
        category: category
    };
}

/**
 * Analyze nikto results
 * @param {Array} findings - Array of findings
 * @returns {Object} - Analysis results
 */
function analyzeNiktoResults(findings) {
    let hasIssues = false;
    let severity = 'info';
    let impact = 'low';

    const criticalCount = findings.filter(f => f.severity === 'critical').length;
    const highCount = findings.filter(f => f.severity === 'high').length;
    const mediumCount = findings.filter(f => f.severity === 'medium').length;

    if (criticalCount > 0) {
        hasIssues = true;
        severity = 'critical';
        impact = 'high';
    } else if (highCount > 0) {
        hasIssues = true;
        severity = 'high';
        impact = 'high';
    } else if (mediumCount > 0) {
        hasIssues = true;
        severity = 'medium';
        impact = 'medium';
    } else if (findings.length > 0) {
        hasIssues = true;
        severity = 'low';
        impact = 'low';
    }

    // Generate remediation advice
    let remediation = '';
    if (hasIssues) {
        remediation = 'Nikto Scan Remediation:\n';
        remediation += '1. Update web server to latest version\n';
        remediation += '2. Apply all security patches\n';
        remediation += '3. Remove or secure default files and directories\n';
        remediation += '4. Configure security headers properly\n';
        remediation += '5. Disable unnecessary HTTP methods\n';
        remediation += '6. Review and fix all identified vulnerabilities\n';
        remediation += '7. Regular security scans and updates';
    } else {
        remediation = 'Web server configuration looks good. Continue regular security scans.';
    }

    return {
        hasIssues,
        severity,
        impact,
        remediation
    };
}

module.exports = runNiktoTest;

