/**
 * Wrapper for basic-security-test.js
 * Converts CLI-based test to async function
 */

const { exec } = require('child_process');
const path = require('path');

module.exports = async function basicSecurityTest(targetUrl) {
    return new Promise((resolve, reject) => {
        const testPath = path.join(__dirname, '../security-tests/basic-security-test.js');
        const command = `node "${testPath}" "${targetUrl}"`;

        console.log(`🔒 Running Basic Security Test on ${targetUrl}`);

        exec(command, { timeout: 60000 }, (error, stdout, stderr) => {
            if (error) {
                console.error(`Error: ${error.message}`);
                return resolve({
                    status: 'error',
                    message: error.message,
                    timestamp: new Date().toISOString(),
                    output: stderr
                });
            }

            // Parse output for results
            const hasWarnings = stdout.includes('⚠️') || stdout.includes('WARNING');
            const hasErrors = stdout.includes('❌') || stdout.includes('ERROR') || stdout.includes('FAIL');
            const hasSuccess = stdout.includes('✅') || stdout.includes('PASS');

            let status = 'success';
            let message = 'Basic security test completed';

            if (hasErrors) {
                status = 'error';
                message = 'Security vulnerabilities found';
            } else if (hasWarnings) {
                status = 'warning';
                message = 'Security warnings detected';
            }

            resolve({
                status,
                message,
                timestamp: new Date().toISOString(),
                output: stdout,
                details: {
                    test: 'basic-security-test',
                    hasWarnings,
                    hasErrors,
                    hasSuccess
                }
            });
        });
    });
};

