/**
 * Dirb Directory Scan Test
 * 
 * Uses Dirb to discover hidden directories and files
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

async function runDirbTest(targetUrl) {
    const startTime = Date.now();
    
    try {
        console.log(`📁 Running Dirb on ${targetUrl}...`);

        try {
            await execAsync('dirb');
        } catch (error) {
            if (!error.message.includes('SYNTAX')) {
                return {
                    status: 'error',
                    name: 'Dirb Directory Scan',
                    description: 'Dirb is not installed',
                    error: 'Dirb is not installed. Please install dirb to use this test.',
                    timestamp: new Date().toISOString(),
                    duration: Date.now() - startTime
                };
            }
        }

        const dirbCommand = `dirb ${targetUrl} -S -w`;

        const { stdout } = await execAsync(dirbCommand, {
            timeout: 180000, // 3 minutes
            maxBuffer: 50 * 1024 * 1024
        });

        const directories = parseDirbOutput(stdout);
        const analysis = analyzeDirectories(directories);

        const duration = Date.now() - startTime;

        return {
            status: analysis.hasIssues ? 'failed' : 'passed',
            name: 'Dirb Directory Scan',
            description: 'Discover hidden directories and files',
            vulnerability_found: analysis.hasIssues,
            severity: analysis.severity,
            impact: analysis.impact,
            details: {
                target: targetUrl,
                directories: directories,
                totalDirectories: directories.length,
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
            name: 'Dirb Directory Scan',
            description: 'Error running Dirb scan',
            error: error.message,
            timestamp: new Date().toISOString(),
            duration: duration
        };
    }
}

function parseDirbOutput(output) {
    const directories = [];
    const lines = output.split('\n');

    for (const line of lines) {
        if (line.includes('CODE:') && line.includes('SIZE:')) {
            const match = line.match(/\+ (.+?) \(CODE:(\d+)\|SIZE:(\d+)\)/);
            if (match) {
                directories.push({
                    path: match[1].trim(),
                    code: parseInt(match[2]),
                    size: parseInt(match[3])
                });
            }
        }
    }

    return directories;
}

function analyzeDirectories(directories) {
    const findings = [];
    let severity = 'info';
    let impact = 'low';
    let hasIssues = false;

    const sensitivePatterns = [
        'admin', 'backup', 'config', 'db', 'database',
        'test', 'dev', 'staging', '.git', '.env'
    ];

    for (const dir of directories) {
        const path = dir.path.toLowerCase();
        
        for (const pattern of sensitivePatterns) {
            if (path.includes(pattern)) {
                findings.push({
                    type: 'sensitive_directory',
                    severity: 'medium',
                    path: dir.path,
                    code: dir.code,
                    issue: `Sensitive directory exposed: ${dir.path}`,
                    reason: `Directory contains sensitive keyword: ${pattern}`
                });
                hasIssues = true;
                severity = 'medium';
                impact = 'medium';
                break;
            }
        }
    }

    let remediation = '';
    if (hasIssues) {
        remediation = 'Dirb Directory Scan Remediation:\n';
        remediation += '1. Remove or protect sensitive directories\n';
        remediation += '2. Implement proper access controls\n';
        remediation += '3. Use .htaccess or nginx rules to block access\n';
        remediation += '4. Remove test/dev directories from production\n';
        remediation += '5. Disable directory listing';
    } else {
        remediation = 'No sensitive directories exposed.';
    }

    return {
        hasIssues,
        severity,
        impact,
        findings,
        remediation
    };
}

module.exports = runDirbTest;

