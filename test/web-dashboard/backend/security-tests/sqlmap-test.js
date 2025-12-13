/**
 * SQLMap SQL Injection Test
 * 
 * Automated SQL injection detection and exploitation using SQLMap
 * Tests for various SQL injection vulnerabilities
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

/**
 * Run SQLMap SQL injection test
 * @param {string} targetUrl - Target URL to test
 * @returns {Promise<Object>} - Test results
 */
async function runSQLMapTest(targetUrl) {
    const startTime = Date.now();
    
    try {
        console.log(`💉 Running SQLMap SQL Injection Test on ${targetUrl}...`);

        // Check if sqlmap is installed
        try {
            await execAsync('sqlmap --version');
        } catch (error) {
            return {
                status: 'error',
                name: 'SQLMap SQL Injection Test',
                description: 'SQLMap is not installed',
                error: 'SQLMap is not installed. Please install sqlmap to use this test.',
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime
            };
        }

        // Run sqlmap scan
        // -u : Target URL
        // --batch : Never ask for user input, use default behavior
        // --random-agent : Use randomly selected HTTP User-Agent header
        // --level=1 : Level of tests (1-5, default 1)
        // --risk=1 : Risk of tests (1-3, default 1)
        // --timeout=10 : Timeout per request
        // --retries=1 : Number of retries
        // --threads=5 : Number of threads
        // --technique=BEUSTQ : SQL injection techniques to use
        const sqlmapCommand = `sqlmap -u "${targetUrl}" --batch --random-agent --level=1 --risk=1 --timeout=10 --retries=1 --threads=5 --technique=BEUSTQ`;

        const { stdout, stderr } = await execAsync(sqlmapCommand, {
            timeout: 180000, // 3 minutes timeout
            maxBuffer: 50 * 1024 * 1024 // 50MB buffer
        });

        // Parse sqlmap output
        const analysis = parseSQLMapOutput(stdout);

        const duration = Date.now() - startTime;

        return {
            status: analysis.vulnerable ? 'failed' : 'passed',
            name: 'SQLMap SQL Injection Test',
            description: 'Automated SQL injection vulnerability detection',
            vulnerability_found: analysis.vulnerable,
            severity: analysis.severity,
            impact: analysis.impact,
            details: {
                target: targetUrl,
                vulnerable: analysis.vulnerable,
                injectionPoints: analysis.injectionPoints,
                dbms: analysis.dbms,
                techniques: analysis.techniques,
                payloads: analysis.payloads,
                findings: analysis.findings,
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
                name: 'SQLMap SQL Injection Test',
                description: 'Scan timed out',
                error: 'SQLMap scan timed out after 3 minutes',
                timestamp: new Date().toISOString(),
                duration: duration
            };
        }

        return {
            status: 'error',
            name: 'SQLMap SQL Injection Test',
            description: 'Error running SQLMap scan',
            error: error.message,
            timestamp: new Date().toISOString(),
            duration: duration
        };
    }
}

/**
 * Parse SQLMap output
 * @param {string} output - SQLMap output
 * @returns {Object} - Parsed analysis
 */
function parseSQLMapOutput(output) {
    const analysis = {
        vulnerable: false,
        severity: 'info',
        impact: 'low',
        injectionPoints: [],
        dbms: 'unknown',
        techniques: [],
        payloads: [],
        findings: [],
        remediation: ''
    };

    const lines = output.split('\n');

    for (const line of lines) {
        // Check if vulnerable
        if (line.includes('is vulnerable') || line.includes('Parameter:') && line.includes('Type:')) {
            analysis.vulnerable = true;
            analysis.severity = 'critical';
            analysis.impact = 'high';
        }

        // Extract DBMS
        const dbmsMatch = line.match(/back-end DBMS:\s*(.+)/i);
        if (dbmsMatch) {
            analysis.dbms = dbmsMatch[1].trim();
        }

        // Extract injection type
        const typeMatch = line.match(/Type:\s*(.+)/i);
        if (typeMatch) {
            const technique = typeMatch[1].trim();
            if (!analysis.techniques.includes(technique)) {
                analysis.techniques.push(technique);
            }
        }

        // Extract parameter
        const paramMatch = line.match(/Parameter:\s*(.+)/i);
        if (paramMatch) {
            const param = paramMatch[1].trim();
            if (!analysis.injectionPoints.includes(param)) {
                analysis.injectionPoints.push(param);
            }
        }

        // Extract payload
        const payloadMatch = line.match(/Payload:\s*(.+)/i);
        if (payloadMatch) {
            analysis.payloads.push(payloadMatch[1].trim());
        }
    }

    // Generate findings
    if (analysis.vulnerable) {
        analysis.findings.push({
            type: 'sql_injection',
            severity: 'critical',
            description: `SQL Injection vulnerability detected`,
            injectionPoints: analysis.injectionPoints,
            dbms: analysis.dbms,
            techniques: analysis.techniques
        });
    }

    // Generate remediation
    if (analysis.vulnerable) {
        analysis.remediation = 'SQL Injection Remediation:\n';
        analysis.remediation += '1. CRITICAL: Use parameterized queries (prepared statements)\n';
        analysis.remediation += '2. Never concatenate user input into SQL queries\n';
        analysis.remediation += '3. Use ORM frameworks with built-in protection\n';
        analysis.remediation += '4. Implement input validation and sanitization\n';
        analysis.remediation += '5. Apply principle of least privilege for database users\n';
        analysis.remediation += '6. Use Web Application Firewall (WAF)\n';
        analysis.remediation += '7. Regular security audits and penetration testing\n';
        analysis.remediation += '8. Update and patch database software';
    } else {
        analysis.remediation = 'No SQL injection vulnerabilities detected. Continue using parameterized queries and input validation.';
    }

    return analysis;
}

module.exports = runSQLMapTest;

