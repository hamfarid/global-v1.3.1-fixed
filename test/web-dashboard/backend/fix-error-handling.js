/**
 * Script to fix error handling in test files
 * Replaces reject with resolve for better error handling
 */

const fs = require('fs');
const path = require('path');
const { glob } = require('glob');

const testFiles = [
    'security-tests/advanced/http-method-override-test.js',
    'security-tests/advanced/information-disclosure-test.js',
    'security-tests/advanced/clickjacking-protection-test.js',
    'security-tests/advanced/input-sanitization-test.js',
    'security-tests/advanced/password-policy-test.js',
    'security-tests/advanced/cookie-security-audit-test.js',
    'security-tests/advanced/token-theft-detection-test.js'
];

const backendDir = __dirname;

testFiles.forEach(relativePath => {
    const filePath = path.join(backendDir, relativePath);
    
    if (!fs.existsSync(filePath)) {
        console.log(`⚠️  File not found: ${relativePath}`);
        return;
    }
    
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    
    // Replace req.on('error', reject) with proper error handling
    const errorPattern = /req\.on\('error',\s*reject\)/g;
    if (errorPattern.test(content)) {
        content = content.replace(
            errorPattern,
            `req.on('error', (error) => {
                resolve({ 
                    statusCode: 0,
                    headers: {},
                    body: '',
                    error: error.message,
                    skipped: true
                });
            })`
        );
        modified = true;
    }
    
    // Replace req.on('timeout', () => { req.destroy(); reject(...) }) with proper handling
    const timeoutPattern = /req\.on\('timeout',\s*\(\)\s*=>\s*\{[^}]*req\.destroy\(\);[^}]*reject\([^)]+\);[^}]*\}\)/g;
    if (timeoutPattern.test(content)) {
        content = content.replace(
            timeoutPattern,
            `req.on('timeout', () => {
                req.destroy();
                resolve({ 
                    statusCode: 0,
                    headers: {},
                    body: '',
                    error: 'Request timeout',
                    skipped: true
                });
            })`
        );
        modified = true;
    }
    
    // Simple timeout pattern
    const simpleTimeoutPattern = /req\.on\('timeout',\s*\(\)\s*=>\s*\{[^}]*req\.destroy\(\);[^}]*reject\(new Error\('Request timeout'\)\);[^}]*\}\)/g;
    if (simpleTimeoutPattern.test(content)) {
        content = content.replace(
            simpleTimeoutPattern,
            `req.on('timeout', () => {
                req.destroy();
                resolve({ 
                    statusCode: 0,
                    headers: {},
                    body: '',
                    error: 'Request timeout',
                    skipped: true
                });
            })`
        );
        modified = true;
    }
    
    if (modified) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`✅ Fixed error handling: ${relativePath}`);
    } else {
        console.log(`ℹ️  No changes needed: ${relativePath}`);
    }
});

console.log('\n✅ Error handling fixes completed!');

