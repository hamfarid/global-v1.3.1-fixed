/**
 * Gobuster Brute Force Test
 * 
 * Uses Gobuster for directory/file brute forcing
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

async function runGobusterTest(targetUrl) {
    const startTime = Date.now();
    
    try {
        console.log(`🔨 Running Gobuster on ${targetUrl}...`);

        try {
            await execAsync('gobuster version');
        } catch (error) {
            return {
                status: 'error',
                name: 'Gobuster Brute Force',
                description: 'Gobuster is not installed',
                error: 'Gobuster is not installed. Please install gobuster to use this test.',
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime
            };
        }

        // Use common wordlist
        const gobusterCommand = `gobuster dir -u ${targetUrl} -w /usr/share/wordlists/dirb/common.txt -q -t 10`;

        const { stdout } = await execAsync(gobusterCommand, {
            timeout: 180000, // 3 minutes
            maxBuffer: 50 * 1024 * 1024
        });

        const paths = parseGobusterOutput(stdout);
        const analysis = analyzePaths(paths);

        const duration = Date.now() - startTime;

        return {
            status: analysis.hasIssues ? 'failed' : 'passed',
            name: 'Gobuster Brute Force',
            description: 'Directory and file brute forcing',
            vulnerability_found: analysis.hasIssues,
            severity: analysis.severity,
            impact: analysis.impact,
            details: {
                target: targetUrl,
                paths: paths,
                totalPaths: paths.length,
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
            name: 'Gobuster Brute Force',
            description: 'Error running Gobuster scan',
            error: error.message,
            timestamp: new Date().toISOString(),
            duration: duration
        };
    }
}

function parseGobusterOutput(output) {
    const paths = [];
    const lines = output.split('\n');

    for (const line of lines) {
        const match = line.match(/(.+?)\s+\(Status: (\d+)\)\s+\[Size: (\d+)\]/);
        if (match) {
            paths.push({
                path: match[1].trim(),
                status: parseInt(match[2]),
                size: parseInt(match[3])
            });
        }
    }

    return paths;
}

function analyzePaths(paths) {
    const findings = [];
    let severity = 'info';
    let impact = 'low';
    let hasIssues = false;

    const sensitivePatterns = [
        'admin', 'backup', 'config', 'db', 'database',
        'test', 'dev', 'staging', 'api', 'private'
    ];

    for (const item of paths) {
        const path = item.path.toLowerCase();
        
        // Check for 200 OK responses
        if (item.status === 200) {
            for (const pattern of sensitivePatterns) {
                if (path.includes(pattern)) {
                    findings.push({
                        type: 'sensitive_path',
                        severity: 'medium',
                        path: item.path,
                        status: item.status,
                        issue: `Sensitive path accessible: ${item.path}`,
                        reason: `Path contains sensitive keyword: ${pattern}`
                    });
                    hasIssues = true;
                    severity = 'medium';
                    impact = 'medium';
                    break;
                }
            }
        }
    }

    let remediation = '';
    if (hasIssues) {
        remediation = 'Gobuster Brute Force Remediation:\n';
        remediation += '1. Protect sensitive paths with authentication\n';
        remediation += '2. Remove unnecessary files and directories\n';
        remediation += '3. Implement rate limiting\n';
        remediation += '4. Use robots.txt carefully (don\'t expose sensitive paths)\n';
        remediation += '5. Regular security audits';
    } else {
        remediation = 'No sensitive paths exposed.';
    }

    return {
        hasIssues,
        severity,
        impact,
        findings,
        remediation
    };
}

module.exports = runGobusterTest;

