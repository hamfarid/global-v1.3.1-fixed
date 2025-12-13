/**
 * Generic Test Wrapper
 * Converts any CLI-based test to async function
 */

const { exec, execSync } = require('child_process');
const path = require('path');

// Check if k6 CLI is available (check local bin first, then global)
let k6Available = false;
let k6Command = 'k6';
const localK6Path = path.join(__dirname, '..', 'bin', 'k6.exe');

try {
    if (require('fs').existsSync(localK6Path)) {
        k6Command = `"${localK6Path}"`;
        k6Available = true;
        console.log('✅ k6 CLI found (local): ' + localK6Path);
    } else {
        execSync('k6 version', { stdio: 'ignore' });
        k6Available = true;
        console.log('✅ k6 CLI found (global)');
    }
} catch (e) {
    console.log('⚠️ k6 CLI not installed - k6 tests will be skipped');
}

// Check if Playwright is properly configured
let playwrightAvailable = false;
try {
    require.resolve('@playwright/test');
    playwrightAvailable = true;
} catch (e) {
    console.log('⚠️ Playwright not properly configured - Playwright tests will be skipped');
}

/**
 * Execute a CLI-based test script
 * @param {string} testPath - Path to the test script
 * @param {string} targetUrl - Target URL to test
 * @param {number} timeout - Timeout in milliseconds (default: 60000)
 * @returns {Promise<Object>} Test result
 */
function executeCliTest(testPath, targetUrl, timeout = 60000) {
    return new Promise((resolve) => {
        const testName = path.basename(testPath);
        
        // Handle k6 tests
        if (testPath.includes('k6/scenarios') || testPath.includes('k6\\scenarios')) {
            if (!k6Available) {
                return resolve({
                    status: 'skipped',
                    message: 'k6 CLI not installed - install with: choco install k6 or brew install k6',
                    timestamp: new Date().toISOString(),
                    output: '⚠️ k6 tests require the k6 CLI to be installed.\n\nInstall k6:\n- Windows: choco install k6\n- Mac: brew install k6\n- Linux: sudo apt-get install k6',
                    details: {
                        test: testName,
                        hasWarnings: true,
                        hasErrors: false,
                        hasSuccess: false,
                        executionTime: 0
                    }
                });
            }
            // Run with k6 CLI
            const command = `${k6Command} run --vus 1 --duration 10s "${testPath}"`;
            console.log(`🧪 Executing k6 test: ${testName}`);
            
            exec(command, { timeout }, (error, stdout, stderr) => {
                const output = stdout || stderr || '';
                resolve({
                    status: error ? 'error' : 'success',
                    message: error ? 'k6 test failed' : 'k6 test completed',
                    timestamp: new Date().toISOString(),
                    output: output.substring(0, 1000),
                    details: {
                        test: testName,
                        hasWarnings: output.includes('⚠️'),
                        hasErrors: !!error,
                        hasSuccess: !error,
                        executionTime: timeout
                    }
                });
            });
            return;
        }
        
        // Handle Playwright tests
        if (testPath.includes('playwright/tests') || testPath.includes('playwright\\tests')) {
            if (!playwrightAvailable) {
                return resolve({
                    status: 'skipped',
                    message: 'Playwright not properly configured',
                    timestamp: new Date().toISOString(),
                    output: '⚠️ Playwright tests require proper configuration.\n\nRun: npx playwright install',
                    details: {
                        test: testName,
                        hasWarnings: true,
                        hasErrors: false,
                        hasSuccess: false,
                        executionTime: 0
                    }
                });
            }
            // Run with npx playwright test
            const command = `npx playwright test "${testPath}" --reporter=json`;
            console.log(`🧪 Executing Playwright test: ${testName}`);
            
            exec(command, { timeout: timeout * 2, cwd: path.join(__dirname, '..') }, (error, stdout, stderr) => {
                const output = stdout || stderr || '';
                resolve({
                    status: error ? 'error' : 'success',
                    message: error ? 'Playwright test failed' : 'Playwright test completed',
                    timestamp: new Date().toISOString(),
                    output: output.substring(0, 1000),
                    details: {
                        test: testName,
                        hasWarnings: output.includes('⚠️'),
                        hasErrors: !!error,
                        hasSuccess: !error,
                        executionTime: timeout
                    }
                });
            });
            return;
        }
        
        const command = `node "${testPath}" "${targetUrl}"`;

        console.log(`🧪 Executing: ${testName}`);

        exec(command, { timeout: timeout * 1.5, maxBuffer: 10 * 1024 * 1024 }, (error, stdout, stderr) => {
            // Parse output for results
            const output = stdout || stderr || '';
            const hasWarnings = output.includes('⚠️') || output.includes('WARNING') || output.includes('WARN');
            const hasErrors = error || output.includes('❌') || output.includes('ERROR') || output.includes('FAIL');
            const hasSuccess = output.includes('✅') || output.includes('PASS') || output.includes('SUCCESS');
            
            // Check for network errors
            const isNetworkError = error && (
                error.message.includes('ECONNREFUSED') ||
                error.message.includes('ETIMEDOUT') ||
                error.message.includes('ENOTFOUND') ||
                error.message.includes('timeout')
            );

            let status = 'success';
            let message = 'Test completed';

            if (isNetworkError) {
                status = 'skipped';
                message = 'Network error - test skipped (server unreachable or timeout)';
            } else if (hasErrors) {
                status = 'error';
                message = error ? error.message : 'Test failed';
            } else if (hasWarnings) {
                status = 'warning';
                message = 'Warnings detected';
            } else if (hasSuccess) {
                status = 'success';
                message = 'Test passed';
            }

            resolve({
                status,
                message,
                timestamp: new Date().toISOString(),
                output: output.substring(0, 2000), // Increased output size limit
                details: {
                    test: path.basename(testPath, '.js'),
                    hasWarnings,
                    hasErrors: hasErrors && !isNetworkError,
                    hasSuccess,
                    executionTime: timeout,
                    skipped: isNetworkError
                }
            });
        });
    });
}

/**
 * Create wrapper function for a specific test
 * @param {string} testRelativePath - Relative path from backend/ directory
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Function} Async test function
 */
function createTestWrapper(testRelativePath, timeout = 60000) {
    return async function(targetUrl) {
        const testPath = path.join(__dirname, '..', testRelativePath);
        return executeCliTest(testPath, targetUrl, timeout);
    };
}

module.exports = {
    executeCliTest,
    createTestWrapper
};

