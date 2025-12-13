/**
 * OWASP Amass Subdomain Enumeration Test
 * 
 * Uses OWASP Amass for comprehensive subdomain discovery
 * Amass is an advanced subdomain enumeration tool
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

/**
 * Run OWASP Amass subdomain enumeration test
 * @param {string} targetUrl - Target URL to enumerate
 * @returns {Promise<Object>} - Test results
 */
async function runAmassTest(targetUrl) {
    const startTime = Date.now();
    
    try {
        // Extract domain from URL
        const url = new URL(targetUrl);
        const domain = url.hostname;

        console.log(`🔍 Running OWASP Amass Subdomain Enumeration on ${domain}...`);

        // Check if amass is installed
        try {
            await execAsync('amass version');
        } catch (error) {
            return {
                status: 'error',
                name: 'OWASP Amass Subdomain Enumeration',
                description: 'OWASP Amass is not installed',
                error: 'OWASP Amass is not installed. Please install amass to use this test.',
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime
            };
        }

        // Run amass enum
        // enum : Perform DNS enumeration
        // -d : Domain to enumerate
        // -passive : Passive enumeration only (no active scanning)
        // -timeout : Timeout in minutes
        const amassCommand = `amass enum -d ${domain} -passive -timeout 3`;

        const { stdout, stderr } = await execAsync(amassCommand, {
            timeout: 240000, // 4 minutes timeout
            maxBuffer: 50 * 1024 * 1024 // 50MB buffer
        });

        // Parse amass output
        const subdomains = parseAmassOutput(stdout);

        // Analyze results
        const analysis = analyzeSubdomains(subdomains, domain);

        const duration = Date.now() - startTime;

        return {
            status: analysis.hasIssues ? 'failed' : 'passed',
            name: 'OWASP Amass Subdomain Enumeration',
            description: 'Comprehensive subdomain discovery using OWASP Amass',
            vulnerability_found: analysis.hasIssues,
            severity: analysis.severity,
            impact: analysis.impact,
            details: {
                domain: domain,
                subdomains: subdomains,
                totalSubdomains: subdomains.length,
                uniqueSubdomains: [...new Set(subdomains)].length,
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

        // Check if it's a timeout
        if (error.killed) {
            return {
                status: 'error',
                name: 'OWASP Amass Subdomain Enumeration',
                description: 'Scan timed out',
                error: 'OWASP Amass scan timed out after 4 minutes',
                timestamp: new Date().toISOString(),
                duration: duration
            };
        }

        return {
            status: 'error',
            name: 'OWASP Amass Subdomain Enumeration',
            description: 'Error running OWASP Amass scan',
            error: error.message,
            timestamp: new Date().toISOString(),
            duration: duration
        };
    }
}

/**
 * Parse amass output to extract subdomains
 * @param {string} output - Amass output
 * @returns {Array} - Array of subdomains
 */
function parseAmassOutput(output) {
    const subdomains = [];
    const lines = output.split('\n');

    for (const line of lines) {
        const trimmed = line.trim();
        
        // Skip empty lines
        if (!trimmed) continue;

        // Amass outputs subdomains one per line
        // Format: subdomain.domain.com
        if (trimmed.includes('.')) {
            subdomains.push(trimmed);
        }
    }

    return subdomains;
}

/**
 * Analyze subdomains for security issues
 * @param {Array} subdomains - Array of subdomains
 * @param {string} domain - Main domain
 * @returns {Object} - Analysis results
 */
function analyzeSubdomains(subdomains, domain) {
    const findings = [];
    let severity = 'info';
    let impact = 'low';
    let hasIssues = false;

    const categories = {
        development: [],
        staging: [],
        admin: [],
        api: [],
        test: [],
        internal: [],
        other: []
    };

    // Categorize subdomains
    for (const subdomain of subdomains) {
        const lower = subdomain.toLowerCase();

        if (lower.includes('dev') || lower.includes('development')) {
            categories.development.push(subdomain);
        } else if (lower.includes('staging') || lower.includes('stage')) {
            categories.staging.push(subdomain);
        } else if (lower.includes('admin') || lower.includes('administrator')) {
            categories.admin.push(subdomain);
        } else if (lower.includes('api')) {
            categories.api.push(subdomain);
        } else if (lower.includes('test') || lower.includes('testing')) {
            categories.test.push(subdomain);
        } else if (lower.includes('internal') || lower.includes('intranet')) {
            categories.internal.push(subdomain);
        } else {
            categories.other.push(subdomain);
        }
    }

    // Check for exposed development/staging environments
    if (categories.development.length > 0 || categories.staging.length > 0) {
        findings.push({
            type: 'exposed_environments',
            severity: 'medium',
            count: categories.development.length + categories.staging.length,
            subdomains: [...categories.development, ...categories.staging],
            issue: 'Development/Staging environments exposed',
            reason: 'These environments may contain sensitive data or debug information'
        });
        hasIssues = true;
        severity = 'medium';
        impact = 'medium';
    }

    // Check for exposed admin panels
    if (categories.admin.length > 0) {
        findings.push({
            type: 'exposed_admin',
            severity: 'high',
            count: categories.admin.length,
            subdomains: categories.admin,
            issue: 'Admin panels exposed',
            reason: 'Admin interfaces should not be publicly accessible'
        });
        hasIssues = true;
        severity = 'high';
        impact = 'high';
    }

    // Check for large attack surface
    if (subdomains.length > 50) {
        findings.push({
            type: 'large_attack_surface',
            severity: 'medium',
            count: subdomains.length,
            issue: 'Large number of subdomains detected',
            reason: 'More subdomains = larger attack surface'
        });
        hasIssues = true;
        if (severity === 'info') {
            severity = 'medium';
            impact = 'medium';
        }
    }

    // Generate remediation
    let remediation = '';
    if (hasIssues) {
        remediation = 'OWASP Amass Subdomain Enumeration Remediation:\n';
        remediation += '1. Remove or secure development/staging environments\n';
        remediation += '2. Restrict admin panels to internal networks only\n';
        remediation += '3. Implement proper access controls on all subdomains\n';
        remediation += '4. Remove unused subdomains\n';
        remediation += '5. Monitor for subdomain takeover vulnerabilities\n';
        remediation += '6. Use WAF to protect exposed services\n';
        remediation += '7. Regular subdomain audits';
    } else {
        remediation = 'Subdomain configuration looks good. Continue monitoring for new subdomains.';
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

module.exports = runAmassTest;

