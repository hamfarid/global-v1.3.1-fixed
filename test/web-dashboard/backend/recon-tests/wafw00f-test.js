/**
 * Wafw00f WAF Detection Test
 * 
 * Uses Wafw00f to detect Web Application Firewalls (WAF)
 * Identifies WAF vendors and configurations
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

/**
 * Run Wafw00f WAF detection test
 * @param {string} targetUrl - Target URL to test
 * @returns {Promise<Object>} - Test results
 */
async function runWafw00fTest(targetUrl) {
    const startTime = Date.now();
    
    try {
        console.log(`🛡️ Running Wafw00f WAF Detection on ${targetUrl}...`);

        // Check if wafw00f is installed
        try {
            await execAsync('wafw00f --version');
        } catch (error) {
            return {
                status: 'error',
                name: 'Wafw00f WAF Detection',
                description: 'Wafw00f is not installed',
                error: 'Wafw00f is not installed. Please install wafw00f to use this test.',
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime
            };
        }

        // Run wafw00f
        // -a : Test all WAFs
        const wafw00fCommand = `wafw00f -a ${targetUrl}`;

        const { stdout, stderr } = await execAsync(wafw00fCommand, {
            timeout: 60000, // 60 seconds timeout
            maxBuffer: 10 * 1024 * 1024 // 10MB buffer
        });

        // Parse wafw00f output
        const wafInfo = parseWafw00fOutput(stdout);

        // Analyze results
        const analysis = analyzeWAFDetection(wafInfo);

        const duration = Date.now() - startTime;

        return {
            status: analysis.hasIssues ? 'failed' : 'passed',
            name: 'Wafw00f WAF Detection',
            description: 'Web Application Firewall detection using Wafw00f',
            vulnerability_found: analysis.hasIssues,
            severity: analysis.severity,
            impact: analysis.impact,
            details: {
                target: targetUrl,
                wafDetected: wafInfo.detected,
                wafName: wafInfo.name,
                wafVendor: wafInfo.vendor,
                findings: analysis.findings,
                rawOutput: stdout
            },
            remediation: analysis.remediation,
            timestamp: new Date().toISOString(),
            duration: duration
        };

    } catch (error) {
        const duration = Date.now() - startTime;

        if (error.killed) {
            return {
                status: 'error',
                name: 'Wafw00f WAF Detection',
                description: 'Scan timed out',
                error: 'Wafw00f scan timed out after 60 seconds',
                timestamp: new Date().toISOString(),
                duration: duration
            };
        }

        return {
            status: 'error',
            name: 'Wafw00f WAF Detection',
            description: 'Error running Wafw00f scan',
            error: error.message,
            timestamp: new Date().toISOString(),
            duration: duration
        };
    }
}

/**
 * Parse Wafw00f output
 * @param {string} output - Wafw00f output
 * @returns {Object} - WAF information
 */
function parseWafw00fOutput(output) {
    const wafInfo = {
        detected: false,
        name: 'None',
        vendor: 'None'
    };

    const lines = output.split('\n');

    for (const line of lines) {
        // Check if WAF is detected
        if (line.includes('is behind')) {
            wafInfo.detected = true;
            
            // Extract WAF name
            const match = line.match(/is behind\s+(.+?)(?:\s+\(|$)/);
            if (match) {
                wafInfo.name = match[1].trim();
            }
        }

        // Check for "No WAF detected"
        if (line.includes('No WAF detected') || line.includes('not behind a WAF')) {
            wafInfo.detected = false;
            wafInfo.name = 'None';
        }
    }

    return wafInfo;
}

/**
 * Analyze WAF detection results
 * @param {Object} wafInfo - WAF information
 * @returns {Object} - Analysis results
 */
function analyzeWAFDetection(wafInfo) {
    const findings = [];
    let severity = 'info';
    let impact = 'low';
    let hasIssues = false;

    if (!wafInfo.detected) {
        findings.push({
            type: 'no_waf',
            severity: 'medium',
            issue: 'No Web Application Firewall detected',
            reason: 'WAF provides additional layer of security against web attacks'
        });
        hasIssues = true;
        severity = 'medium';
        impact = 'medium';
    } else {
        findings.push({
            type: 'waf_detected',
            severity: 'info',
            wafName: wafInfo.name,
            issue: `WAF detected: ${wafInfo.name}`,
            reason: 'Good - WAF provides protection against common web attacks'
        });
    }

    // Generate remediation
    let remediation = '';
    if (!wafInfo.detected) {
        remediation = 'WAF Detection Remediation:\n';
        remediation += '1. Consider implementing a Web Application Firewall (WAF)\n';
        remediation += '2. Popular WAF solutions: Cloudflare, AWS WAF, ModSecurity\n';
        remediation += '3. WAF protects against: SQL Injection, XSS, DDoS, etc.\n';
        remediation += '4. Configure WAF rules based on your application\n';
        remediation += '5. Regular WAF rule updates and monitoring';
    } else {
        remediation = `WAF detected (${wafInfo.name}). Ensure it's properly configured and updated.`;
    }

    return {
        hasIssues,
        severity,
        impact,
        findings,
        remediation
    };
}

module.exports = runWafw00fTest;

