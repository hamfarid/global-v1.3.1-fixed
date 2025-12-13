/**
 * WhatWeb Fingerprinting Test
 * 
 * Uses WhatWeb to identify web technologies
 * Detects CMS, frameworks, servers, and more
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

/**
 * Run WhatWeb fingerprinting test
 * @param {string} targetUrl - Target URL to fingerprint
 * @returns {Promise<Object>} - Test results
 */
async function runWhatWebTest(targetUrl) {
    const startTime = Date.now();
    
    try {
        console.log(`🔎 Running WhatWeb Fingerprinting on ${targetUrl}...`);

        // Check if whatweb is installed
        try {
            await execAsync('whatweb --version');
        } catch (error) {
            return {
                status: 'error',
                name: 'WhatWeb Fingerprinting',
                description: 'WhatWeb is not installed',
                error: 'WhatWeb is not installed. Please install whatweb to use this test.',
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime
            };
        }

        // Run whatweb
        // --log-json : JSON output
        // -a 3 : Aggression level (1-4)
        const whatwebCommand = `whatweb --log-json=/dev/stdout -a 3 ${targetUrl}`;

        const { stdout, stderr } = await execAsync(whatwebCommand, {
            timeout: 60000, // 60 seconds timeout
            maxBuffer: 10 * 1024 * 1024 // 10MB buffer
        });

        // Parse whatweb JSON output
        const technologies = parseWhatWebOutput(stdout);

        // Analyze results
        const analysis = analyzeTechnologies(technologies);

        const duration = Date.now() - startTime;

        return {
            status: analysis.hasIssues ? 'failed' : 'passed',
            name: 'WhatWeb Fingerprinting',
            description: 'Web technology identification using WhatWeb',
            vulnerability_found: analysis.hasIssues,
            severity: analysis.severity,
            impact: analysis.impact,
            details: {
                target: targetUrl,
                technologies: technologies,
                totalTechnologies: technologies.length,
                findings: analysis.findings,
                categories: analysis.categories,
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
                name: 'WhatWeb Fingerprinting',
                description: 'Scan timed out',
                error: 'WhatWeb scan timed out after 60 seconds',
                timestamp: new Date().toISOString(),
                duration: duration
            };
        }

        return {
            status: 'error',
            name: 'WhatWeb Fingerprinting',
            description: 'Error running WhatWeb scan',
            error: error.message,
            timestamp: new Date().toISOString(),
            duration: duration
        };
    }
}

/**
 * Parse WhatWeb JSON output
 * @param {string} output - WhatWeb JSON output
 * @returns {Array} - Array of technologies
 */
function parseWhatWebOutput(output) {
    const technologies = [];
    
    try {
        const lines = output.split('\n').filter(line => line.trim());
        
        for (const line of lines) {
            try {
                const data = JSON.parse(line);
                
                if (data.plugins) {
                    for (const [name, details] of Object.entries(data.plugins)) {
                        technologies.push({
                            name: name,
                            version: details.version ? details.version.join(', ') : 'unknown',
                            string: details.string ? details.string.join(', ') : ''
                        });
                    }
                }
            } catch (e) {
                continue;
            }
        }
    } catch (error) {
        // Fallback to text parsing if JSON fails
    }

    return technologies;
}

/**
 * Analyze technologies for security issues
 * @param {Array} technologies - Array of technologies
 * @returns {Object} - Analysis results
 */
function analyzeTechnologies(technologies) {
    const findings = [];
    let severity = 'info';
    let impact = 'low';
    let hasIssues = false;

    const categories = {
        servers: [],
        frameworks: [],
        cms: [],
        javascript: [],
        other: []
    };

    // Categorize technologies
    for (const tech of technologies) {
        const name = tech.name.toLowerCase();
        
        if (name.includes('apache') || name.includes('nginx') || name.includes('iis')) {
            categories.servers.push(tech);
        } else if (name.includes('wordpress') || name.includes('joomla') || name.includes('drupal')) {
            categories.cms.push(tech);
        } else if (name.includes('react') || name.includes('vue') || name.includes('angular') || name.includes('jquery')) {
            categories.javascript.push(tech);
        } else if (name.includes('php') || name.includes('python') || name.includes('ruby') || name.includes('node')) {
            categories.frameworks.push(tech);
        } else {
            categories.other.push(tech);
        }
    }

    // Check for version disclosure
    const versioned = technologies.filter(t => t.version && t.version !== 'unknown');
    if (versioned.length > 0) {
        findings.push({
            type: 'version_disclosure',
            severity: 'low',
            count: versioned.length,
            technologies: versioned,
            issue: 'Technology versions disclosed',
            reason: 'Version information helps attackers identify known vulnerabilities'
        });
        hasIssues = true;
        severity = 'low';
        impact = 'low';
    }

    // Generate remediation
    let remediation = '';
    if (hasIssues) {
        remediation = 'WhatWeb Fingerprinting Remediation:\n';
        remediation += '1. Hide or obfuscate server version headers\n';
        remediation += '2. Remove unnecessary technology fingerprints\n';
        remediation += '3. Keep all software up to date\n';
        remediation += '4. Use security headers to prevent information disclosure\n';
        remediation += '5. Regular security audits';
    } else {
        remediation = 'Technology fingerprinting looks minimal. Continue monitoring.';
    }

    return {
        hasIssues,
        severity,
        impact,
        findings,
        categories,
        remediation
    };
}

module.exports = runWhatWebTest;

