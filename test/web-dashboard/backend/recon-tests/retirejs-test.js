/**
 * Retire.js JavaScript Vulnerabilities Test
 * 
 * Uses Retire.js to detect known vulnerabilities in JavaScript libraries
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

/**
 * Run Retire.js test
 * @param {string} targetUrl - Target URL to scan
 * @returns {Promise<Object>} - Test results
 */
async function runRetireJsTest(targetUrl) {
    const startTime = Date.now();
    
    try {
        console.log(`📚 Running Retire.js on ${targetUrl}...`);

        // Check if retire is installed
        try {
            await execAsync('retire --version');
        } catch (error) {
            return {
                status: 'error',
                name: 'Retire.js JavaScript Vulnerabilities',
                description: 'Retire.js is not installed',
                error: 'Retire.js is not installed. Please install retire to use this test.',
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime
            };
        }

        // Run retire
        const retireCommand = `retire --outputformat json --outputpath /tmp/retire-output.json ${targetUrl} || true`;

        await execAsync(retireCommand, {
            timeout: 120000, // 2 minutes
            maxBuffer: 10 * 1024 * 1024
        });

        // Read output
        const { stdout: outputContent } = await execAsync('cat /tmp/retire-output.json || echo "[]"');
        
        const vulnerabilities = parseRetireOutput(outputContent);
        const analysis = analyzeVulnerabilities(vulnerabilities);

        const duration = Date.now() - startTime;

        return {
            status: analysis.hasIssues ? 'failed' : 'passed',
            name: 'Retire.js JavaScript Vulnerabilities',
            description: 'Detect known vulnerabilities in JavaScript libraries',
            vulnerability_found: analysis.hasIssues,
            severity: analysis.severity,
            impact: analysis.impact,
            details: {
                target: targetUrl,
                vulnerabilities: vulnerabilities,
                totalVulnerabilities: vulnerabilities.length,
                findings: analysis.findings,
                libraries: analysis.libraries
            },
            remediation: analysis.remediation,
            timestamp: new Date().toISOString(),
            duration: duration
        };

    } catch (error) {
        const duration = Date.now() - startTime;

        return {
            status: 'error',
            name: 'Retire.js JavaScript Vulnerabilities',
            description: 'Error running Retire.js scan',
            error: error.message,
            timestamp: new Date().toISOString(),
            duration: duration
        };
    }
}

function parseRetireOutput(output) {
    const vulnerabilities = [];
    
    try {
        const data = JSON.parse(output);
        
        if (Array.isArray(data)) {
            for (const item of data) {
                if (item.results && Array.isArray(item.results)) {
                    for (const result of item.results) {
                        vulnerabilities.push({
                            component: result.component || 'unknown',
                            version: result.version || 'unknown',
                            vulnerabilities: result.vulnerabilities || [],
                            file: item.file || 'unknown'
                        });
                    }
                }
            }
        }
    } catch (e) {
        // Parsing failed
    }

    return vulnerabilities;
}

function analyzeVulnerabilities(vulnerabilities) {
    const findings = [];
    let severity = 'info';
    let impact = 'low';
    let hasIssues = false;

    const libraries = new Set();

    for (const vuln of vulnerabilities) {
        libraries.add(vuln.component);

        if (vuln.vulnerabilities && vuln.vulnerabilities.length > 0) {
            findings.push({
                type: 'vulnerable_library',
                severity: 'high',
                component: vuln.component,
                version: vuln.version,
                count: vuln.vulnerabilities.length,
                issue: `Vulnerable JavaScript library: ${vuln.component} ${vuln.version}`,
                reason: `${vuln.vulnerabilities.length} known vulnerabilities found`
            });
            hasIssues = true;
            severity = 'high';
            impact = 'high';
        }
    }

    let remediation = '';
    if (hasIssues) {
        remediation = 'Retire.js Vulnerabilities Remediation:\n';
        remediation += '1. Update all vulnerable JavaScript libraries to latest versions\n';
        remediation += '2. Remove unused JavaScript libraries\n';
        remediation += '3. Use npm audit or yarn audit for dependency scanning\n';
        remediation += '4. Implement Subresource Integrity (SRI) for CDN libraries\n';
        remediation += '5. Regular security audits of frontend dependencies\n';
        remediation += '6. Use automated tools like Snyk or Dependabot';
    } else {
        remediation = 'No known vulnerabilities detected in JavaScript libraries.';
    }

    return {
        hasIssues,
        severity,
        impact,
        findings,
        libraries: Array.from(libraries),
        remediation
    };
}

module.exports = runRetireJsTest;

