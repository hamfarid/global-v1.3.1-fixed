/**
 * Nuclei Template-Based Vulnerability Scan Test
 * 
 * Uses Nuclei with community templates to scan for known vulnerabilities
 * Nuclei is a fast and customizable vulnerability scanner
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

/**
 * Run Nuclei template-based vulnerability scan
 * @param {string} targetUrl - Target URL to scan
 * @returns {Promise<Object>} - Test results
 */
async function runNucleiTest(targetUrl) {
    const startTime = Date.now();
    
    try {
        console.log(`🔬 Running Nuclei Template Scan on ${targetUrl}...`);

        // Check if nuclei is installed
        try {
            await execAsync('nuclei -version');
        } catch (error) {
            return {
                status: 'error',
                name: 'Nuclei Template Scan',
                description: 'Nuclei is not installed',
                error: 'Nuclei is not installed. Please install nuclei to use this test.',
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime
            };
        }

        // Run nuclei scan
        // -u : Target URL
        // -s : Severity filter (critical,high,medium,low,info)
        // -json : JSON output
        // -timeout : Timeout per request
        // -retries : Number of retries
        // -rate-limit : Maximum requests per second
        const nucleiCommand = `nuclei -u ${targetUrl} -s critical,high,medium,low,info -json -timeout 10 -retries 1 -rate-limit 150`;

        const { stdout, stderr } = await execAsync(nucleiCommand, {
            timeout: 300000, // 5 minutes timeout
            maxBuffer: 50 * 1024 * 1024 // 50MB buffer
        });

        // Parse nuclei JSON output
        const findings = parseNucleiOutput(stdout);

        // Analyze results
        const analysis = analyzeNucleiResults(findings);

        const duration = Date.now() - startTime;

        return {
            status: analysis.hasIssues ? 'failed' : 'passed',
            name: 'Nuclei Template Scan',
            description: 'Template-based vulnerability scanning using Nuclei',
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
                infoCount: findings.filter(f => f.severity === 'info').length,
                categories: getCategoryCounts(findings),
                scanDuration: `${duration}ms`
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
                name: 'Nuclei Template Scan',
                description: 'Scan timed out',
                error: 'Nuclei scan timed out after 5 minutes',
                timestamp: new Date().toISOString(),
                duration: duration
            };
        }

        return {
            status: 'error',
            name: 'Nuclei Template Scan',
            description: 'Error running Nuclei scan',
            error: error.message,
            timestamp: new Date().toISOString(),
            duration: duration
        };
    }
}

/**
 * Parse nuclei JSON output
 * @param {string} output - Nuclei JSON output
 * @returns {Array} - Array of findings
 */
function parseNucleiOutput(output) {
    const findings = [];
    const lines = output.split('\n').filter(line => line.trim());

    for (const line of lines) {
        try {
            const result = JSON.parse(line);
            
            if (result.info) {
                findings.push({
                    templateId: result['template-id'] || result.templateID || 'unknown',
                    name: result.info.name || 'Unknown Vulnerability',
                    severity: result.info.severity || 'info',
                    description: result.info.description || '',
                    tags: result.info.tags || [],
                    reference: result.info.reference || [],
                    matchedAt: result['matched-at'] || result.matchedAt || '',
                    extractedResults: result['extracted-results'] || [],
                    type: result.type || 'unknown'
                });
            }
        } catch (e) {
            // Skip invalid JSON lines
            continue;
        }
    }

    return findings;
}

/**
 * Get category counts from findings
 * @param {Array} findings - Array of findings
 * @returns {Object} - Category counts
 */
function getCategoryCounts(findings) {
    const categories = {};
    
    for (const finding of findings) {
        for (const tag of finding.tags) {
            categories[tag] = (categories[tag] || 0) + 1;
        }
    }
    
    return categories;
}

/**
 * Analyze nuclei results
 * @param {Array} findings - Array of findings
 * @returns {Object} - Analysis results
 */
function analyzeNucleiResults(findings) {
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
        remediation = 'Nuclei Scan Remediation:\n';
        remediation += '1. Review all identified vulnerabilities by severity\n';
        remediation += '2. Apply security patches for critical and high severity issues immediately\n';
        remediation += '3. Update all software components to latest versions\n';
        remediation += '4. Implement security headers and configurations\n';
        remediation += '5. Remove or secure exposed sensitive endpoints\n';
        remediation += '6. Regular vulnerability scans with updated templates\n';
        remediation += '7. Follow template-specific remediation guidance';
    } else {
        remediation = 'No vulnerabilities detected. Continue regular security scans with updated templates.';
    }

    return {
        hasIssues,
        severity,
        impact,
        remediation
    };
}

module.exports = runNucleiTest;

