/**
 * WPScan WordPress Security Test
 * 
 * Uses WPScan to scan WordPress sites for vulnerabilities
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

async function runWPScanTest(targetUrl) {
    const startTime = Date.now();
    
    try {
        console.log(`🔍 Running WPScan on ${targetUrl}...`);

        try {
            await execAsync('wpscan --version');
        } catch (error) {
            return {
                status: 'error',
                name: 'WPScan WordPress Security',
                description: 'WPScan is not installed',
                error: 'WPScan is not installed. Please install wpscan to use this test.',
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime
            };
        }

        // Run WPScan
        const wpscanCommand = `wpscan --url ${targetUrl} --format json --no-banner`;

        const { stdout } = await execAsync(wpscanCommand, {
            timeout: 300000, // 5 minutes
            maxBuffer: 50 * 1024 * 1024
        });

        const scanResults = parseWPScanOutput(stdout);
        const analysis = analyzeWPScan(scanResults);

        const duration = Date.now() - startTime;

        return {
            status: analysis.hasIssues ? 'failed' : 'passed',
            name: 'WPScan WordPress Security',
            description: 'WordPress security vulnerability scanner',
            vulnerability_found: analysis.hasIssues,
            severity: analysis.severity,
            impact: analysis.impact,
            details: {
                target: targetUrl,
                isWordPress: scanResults.isWordPress,
                version: scanResults.version,
                vulnerabilities: scanResults.vulnerabilities,
                plugins: scanResults.plugins,
                themes: scanResults.themes,
                findings: analysis.findings
            },
            remediation: analysis.remediation,
            timestamp: new Date().toISOString(),
            duration: duration
        };

    } catch (error) {
        const duration = Date.now() - startTime;

        // Check if it's not a WordPress site
        if (error.message.includes('does not seem to be running WordPress')) {
            return {
                status: 'passed',
                name: 'WPScan WordPress Security',
                description: 'Not a WordPress site',
                vulnerability_found: false,
                severity: 'info',
                impact: 'none',
                details: {
                    target: targetUrl,
                    isWordPress: false,
                    message: 'Target is not a WordPress site'
                },
                remediation: 'N/A - Not a WordPress site',
                timestamp: new Date().toISOString(),
                duration: duration
            };
        }

        return {
            status: 'error',
            name: 'WPScan WordPress Security',
            description: 'Error running WPScan',
            error: error.message,
            timestamp: new Date().toISOString(),
            duration: duration
        };
    }
}

function parseWPScanOutput(output) {
    const scanResults = {
        isWordPress: false,
        version: 'unknown',
        vulnerabilities: [],
        plugins: [],
        themes: []
    };

    try {
        const data = JSON.parse(output);

        if (data.version) {
            scanResults.isWordPress = true;
            scanResults.version = data.version.number || 'unknown';
            
            if (data.version.vulnerabilities) {
                scanResults.vulnerabilities.push(...data.version.vulnerabilities);
            }
        }

        if (data.plugins) {
            for (const [name, plugin] of Object.entries(data.plugins)) {
                scanResults.plugins.push({
                    name: name,
                    version: plugin.version?.number || 'unknown',
                    vulnerabilities: plugin.vulnerabilities || []
                });
            }
        }

        if (data.themes) {
            for (const [name, theme] of Object.entries(data.themes)) {
                scanResults.themes.push({
                    name: name,
                    version: theme.version?.number || 'unknown',
                    vulnerabilities: theme.vulnerabilities || []
                });
            }
        }
    } catch (e) {
        // Parsing failed
    }

    return scanResults;
}

function analyzeWPScan(scanResults) {
    const findings = [];
    let severity = 'info';
    let impact = 'low';
    let hasIssues = false;

    if (!scanResults.isWordPress) {
        return {
            hasIssues: false,
            severity: 'info',
            impact: 'none',
            findings: [],
            remediation: 'N/A - Not a WordPress site'
        };
    }

    // Check WordPress core vulnerabilities
    if (scanResults.vulnerabilities.length > 0) {
        findings.push({
            type: 'core_vulnerabilities',
            severity: 'critical',
            count: scanResults.vulnerabilities.length,
            version: scanResults.version,
            issue: `WordPress core has ${scanResults.vulnerabilities.length} known vulnerabilities`,
            reason: 'Outdated WordPress version with known security issues'
        });
        hasIssues = true;
        severity = 'critical';
        impact = 'critical';
    }

    // Check plugin vulnerabilities
    for (const plugin of scanResults.plugins) {
        if (plugin.vulnerabilities.length > 0) {
            findings.push({
                type: 'plugin_vulnerabilities',
                severity: 'high',
                plugin: plugin.name,
                version: plugin.version,
                count: plugin.vulnerabilities.length,
                issue: `Plugin ${plugin.name} has ${plugin.vulnerabilities.length} vulnerabilities`,
                reason: 'Vulnerable plugin installed'
            });
            hasIssues = true;
            if (severity !== 'critical') severity = 'high';
            if (impact !== 'critical') impact = 'high';
        }
    }

    let remediation = '';
    if (hasIssues) {
        remediation = 'WPScan WordPress Remediation:\n';
        remediation += '1. Update WordPress core to the latest version\n';
        remediation += '2. Update all plugins to latest versions\n';
        remediation += '3. Remove unused plugins and themes\n';
        remediation += '4. Enable automatic updates\n';
        remediation += '5. Use security plugins (Wordfence, Sucuri)\n';
        remediation += '6. Regular security audits';
    } else {
        remediation = 'WordPress installation appears secure. Keep it updated!';
    }

    return {
        hasIssues,
        severity,
        impact,
        findings,
        remediation
    };
}

module.exports = runWPScanTest;

