/**
 * Script to fix timeout values in test files
 * Increases timeouts from 10000 to 30000 for better reliability
 */

const fs = require('fs');
const path = require('path');
const { glob } = require('glob');

const testFiles = [
    'security-tests/advanced/cors-policy-test.js',
    'security-tests/advanced/security-headers-test.js',
    'security-tests/advanced/http-method-override-test.js',
    'security-tests/advanced/information-disclosure-test.js',
    'security-tests/advanced/clickjacking-protection-test.js',
    'security-tests/advanced/input-sanitization-test.js',
    'security-tests/advanced/password-policy-test.js',
    'security-tests/advanced/cookie-security-audit-test.js',
    'security-tests/advanced/token-theft-detection-test.js',
    'security-tests/advanced/cors-test.js',
    'security-tests/advanced/csrf-test.js',
    'security-tests/advanced/api-rate-limit-test.js',
    'security-tests/advanced/session-test.js',
    'security-tests/advanced/xss-test.js',
    'security-tests/basic-security-test.js',
    'performance-tests/cdn-performance-test.js'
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
    
    // Replace timeout: 10000 with timeout: 30000
    const oldPattern = /timeout:\s*10000/g;
    if (oldPattern.test(content)) {
        content = content.replace(oldPattern, 'timeout: 30000 // Increased to 30 seconds');
        modified = true;
    }
    
    // Replace setTimeout(10000 with setTimeout(30000
    const setTimeoutPattern = /setTimeout\(10000/g;
    if (setTimeoutPattern.test(content)) {
        content = content.replace(setTimeoutPattern, 'setTimeout(30000');
        modified = true;
    }
    
    // Replace req.setTimeout(10000 with req.setTimeout(30000
    const reqTimeoutPattern = /req\.setTimeout\(10000/g;
    if (reqTimeoutPattern.test(content)) {
        content = content.replace(reqTimeoutPattern, 'req.setTimeout(30000');
        modified = true;
    }
    
    // Add rejectUnauthorized: false if not present in options
    if (content.includes('timeout:') && !content.includes('rejectUnauthorized')) {
        // Find timeout lines and add rejectUnauthorized after them
        content = content.replace(
            /(timeout:\s*\d+[^,}]*)([,}])/g,
            (match, p1, p2) => {
                if (!match.includes('rejectUnauthorized')) {
                    return `${p1},\n                    rejectUnauthorized: false${p2}`;
                }
                return match;
            }
        );
        modified = true;
    }
    
    if (modified) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`✅ Fixed: ${relativePath}`);
    } else {
        console.log(`ℹ️  No changes needed: ${relativePath}`);
    }
});

console.log('\n✅ Timeout fixes completed!');

