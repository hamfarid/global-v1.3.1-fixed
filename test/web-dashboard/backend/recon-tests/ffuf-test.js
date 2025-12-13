/**
 * FFuf Fast Fuzzing Test
 * 
 * Uses FFuf for fast web fuzzing
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

async function runFfufTest(targetUrl) {
    const startTime = Date.now();
    
    try {
        console.log(`⚡ Running FFuf on ${targetUrl}...`);

        try {
            await execAsync('ffuf -V');
        } catch (error) {
            return {
                status: 'error',
                name: 'FFuf Fast Fuzzing',
                description: 'FFuf is not installed',
                error: 'FFuf is not installed. Please install ffuf to use this test.',
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime
            };
        }

        // Prepare URL with FUZZ keyword
        const fuzzUrl = targetUrl.endsWith('/') ? `${targetUrl}FUZZ` : `${targetUrl}/FUZZ`;
        
        const ffufCommand = `ffuf -u ${fuzzUrl} -w /usr/share/wordlists/dirb/common.txt -mc 200,301,302,403 -t 10 -s`;

        const { stdout } = await execAsync(ffufCommand, {
            timeout: 180000, // 3 minutes
            maxBuffer: 50 * 1024 * 1024
        });

        const results = parseFfufOutput(stdout);
        const analysis = analyzeResults(results);

        const duration = Date.now() - startTime;

        return {
            status: analysis.hasIssues ? 'failed' : 'passed',
            name: 'FFuf Fast Fuzzing',
            description: 'Fast web fuzzing for hidden resources',
            vulnerability_found: analysis.hasIssues,
            severity: analysis.severity,
            impact: analysis.impact,
            details: {
                target: targetUrl,
                results: results,
                totalResults: results.length,
                findings: analysis.findings
            },
            remediation: analysis.remediation,
            timestamp: new Date().toISOString(),
            duration: duration
        };

    } catch (error) {
        const duration = Date.now() - startTime;

        return {
            status: 'error',
            name: 'FFuf Fast Fuzzing',
            description: 'Error running FFuf scan',
            error: error.message,
            timestamp: new Date().toISOString(),
            duration: duration
        };
    }
}

function parseFfufOutput(output) {
    const results = [];
    const lines = output.split('\n');

    for (const line of lines) {
        // FFuf silent mode outputs: url [Status: code, Size: size, Words: words, Lines: lines]
        const match = line.match(/(.+?)\s+\[Status: (\d+), Size: (\d+)/);
        if (match) {
            results.push({
                url: match[1].trim(),
                status: parseInt(match[2]),
                size: parseInt(match[3])
            });
        }
    }

    return results;
}

function analyzeResults(results) {
    const findings = [];
    let severity = 'info';
    let impact = 'low';
    let hasIssues = false;

    const sensitivePatterns = [
        'admin', 'backup', 'config', 'db', 'database',
        'test', 'dev', 'staging', 'api', 'private', 'secret'
    ];

    for (const result of results) {
        const url = result.url.toLowerCase();
        
        // Check for accessible resources
        if (result.status === 200 || result.status === 301 || result.status === 302) {
            for (const pattern of sensitivePatterns) {
                if (url.includes(pattern)) {
                    findings.push({
                        type: 'sensitive_resource',
                        severity: result.status === 200 ? 'medium' : 'low',
                        url: result.url,
                        status: result.status,
                        issue: `Sensitive resource found: ${result.url}`,
                        reason: `URL contains sensitive keyword: ${pattern}`
                    });
                    hasIssues = true;
                    severity = result.status === 200 ? 'medium' : 'low';
                    impact = result.status === 200 ? 'medium' : 'low';
                    break;
                }
            }
        }

        // Check for 403 Forbidden (might indicate protected resources)
        if (result.status === 403) {
            findings.push({
                type: 'forbidden_resource',
                severity: 'info',
                url: result.url,
                status: result.status,
                issue: `Forbidden resource: ${result.url}`,
                reason: 'Resource exists but access is denied'
            });
        }
    }

    let remediation = '';
    if (hasIssues) {
        remediation = 'FFuf Fast Fuzzing Remediation:\n';
        remediation += '1. Remove or protect sensitive resources\n';
        remediation += '2. Implement proper authentication\n';
        remediation += '3. Use rate limiting to prevent fuzzing\n';
        remediation += '4. Monitor for fuzzing attempts\n';
        remediation += '5. Regular security audits';
    } else {
        remediation = 'No sensitive resources exposed.';
    }

    return {
        hasIssues,
        severity,
        impact,
        findings,
        remediation
    };
}

module.exports = runFfufTest;

