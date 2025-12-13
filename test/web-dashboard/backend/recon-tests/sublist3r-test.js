/**
 * Sublist3r Subdomain Enumeration Test
 * 
 * This test uses Sublist3r to enumerate subdomains of the target domain.
 * Sublist3r is a python tool designed to enumerate subdomains using OSINT.
 * 
 * Installation:
 * git clone https://github.com/aboul3la/Sublist3r.git
 * cd Sublist3r
 * pip install -r requirements.txt
 * 
 * Or install via pip:
 * pip install sublist3r
 */

const { exec } = require('child_process');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

/**
 * Extract domain from URL
 * @param {string} targetUrl - The target URL
 * @returns {string} - The domain
 */
function extractDomain(targetUrl) {
    try {
        const url = new URL(targetUrl);
        return url.hostname;
    } catch (error) {
        // If URL parsing fails, assume it's already a domain
        return targetUrl.replace(/^https?:\/\//, '').split('/')[0];
    }
}

/**
 * Run Sublist3r subdomain enumeration
 * @param {string} targetUrl - The target URL or domain
 * @returns {Promise<Object>} - Test results
 */
async function runSublist3rTest(targetUrl) {
    return new Promise((resolve) => {
        const domain = extractDomain(targetUrl);
        const outputFile = path.join(__dirname, `../reports/sublist3r_${domain}_${Date.now()}.txt`);
        
        console.log(`🔍 Running Sublist3r for domain: ${domain}`);
        
        // Sublist3r command
        // -d: domain
        // -o: output file
        // -t: threads (default: 10)
        const command = `sublist3r -d ${domain} -o ${outputFile} -t 10`;
        
        const startTime = Date.now();
        
        exec(command, { timeout: 120000 }, (error, stdout, stderr) => {
            const endTime = Date.now();
            const duration = endTime - startTime;
            
            // Check if Sublist3r is installed
            if (error && error.message.includes('command not found')) {
                resolve({
                    status: 'failed',
                    error: 'Sublist3r not installed',
                    message: 'Sublist3r is not installed. Install it with: pip install sublist3r',
                    remediation: {
                        steps: [
                            'Install Sublist3r: pip install sublist3r',
                            'Or clone from GitHub: git clone https://github.com/aboul3la/Sublist3r.git',
                            'Install dependencies: pip install -r requirements.txt'
                        ],
                        references: ['https://github.com/aboul3la/Sublist3r']
                    }
                });
                return;
            }
            
            // Check for timeout
            if (error && error.killed) {
                resolve({
                    status: 'failed',
                    error: 'Timeout',
                    message: 'Sublist3r scan timed out after 2 minutes',
                    duration: duration
                });
                return;
            }
            
            // Check for other errors
            if (error) {
                resolve({
                    status: 'failed',
                    error: error.message,
                    message: `Sublist3r scan failed: ${error.message}`,
                    duration: duration
                });
                return;
            }
            
            // Read output file
            let subdomains = [];
            if (fs.existsSync(outputFile)) {
                const content = fs.readFileSync(outputFile, 'utf8');
                subdomains = content.split('\n').filter(line => line.trim() !== '');
            }
            
            // Parse stdout for additional info
            const totalSubdomains = subdomains.length;
            
            // Analyze results
            if (totalSubdomains === 0) {
                resolve({
                    status: 'passed',
                    message: 'No subdomains found',
                    details: {
                        domain: domain,
                        total_subdomains: 0,
                        duration: `${(duration / 1000).toFixed(2)}s`
                    },
                    output: stdout
                });
            } else if (totalSubdomains > 50) {
                // Large attack surface
                resolve({
                    status: 'warning',
                    vulnerability_found: true,
                    severity: 'medium',
                    name: 'Large Attack Surface',
                    description: `Found ${totalSubdomains} subdomains. This increases the attack surface.`,
                    impact: 'Each subdomain is a potential entry point for attackers. Unused or forgotten subdomains may have vulnerabilities.',
                    remediation: {
                        steps: [
                            'Review all discovered subdomains',
                            'Decommission unused subdomains',
                            'Ensure all subdomains are properly secured',
                            'Implement subdomain monitoring',
                            'Use wildcard DNS carefully'
                        ],
                        references: [
                            'OWASP: Subdomain Takeover',
                            'CWE-200: Exposure of Sensitive Information'
                        ]
                    },
                    evidence: {
                        domain: domain,
                        total_subdomains: totalSubdomains,
                        subdomains: subdomains.slice(0, 20), // First 20 subdomains
                        output_file: outputFile,
                        duration: `${(duration / 1000).toFixed(2)}s`
                    },
                    output: stdout
                });
            } else {
                // Moderate number of subdomains
                resolve({
                    status: 'passed',
                    message: `Found ${totalSubdomains} subdomains`,
                    details: {
                        domain: domain,
                        total_subdomains: totalSubdomains,
                        subdomains: subdomains,
                        output_file: outputFile,
                        duration: `${(duration / 1000).toFixed(2)}s`
                    },
                    output: stdout
                });
            }
        });
    });
}

module.exports = runSublist3rTest;

