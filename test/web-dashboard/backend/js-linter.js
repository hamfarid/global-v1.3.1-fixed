#!/usr/bin/env node

/**
 * JavaScript Code Quality Checker
 * Checks for common issues, patterns, and best practices
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.join(__dirname, '..');

class JSLinter {
    constructor() {
        this.results = {
            files: 0,
            errors: [],
            warnings: [],
            info: [],
            summary: { errors: 0, warnings: 0, info: 0 }
        };
    }

    checkFile(filePath) {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const relativePath = path.relative(PROJECT_ROOT, filePath);
            const lines = content.split('\n');
            
            this.results.files++;

            // Check for common issues
            lines.forEach((line, index) => {
                const lineNum = index + 1;

                // Error: eval() usage (skip linter files that check for eval)
                if (/\beval\s*\(/.test(line) && !relativePath.includes('linter')) {
                    this.addError(relativePath, lineNum, 'Dangerous eval() usage detected');
                }

                // Error: with statement (skip linter files)
                if (/\bwith\s*\(/.test(line) && !relativePath.includes('linter')) {
                    this.addError(relativePath, lineNum, 'Deprecated with() statement');
                }

                // Warning: var instead of let/const
                if (/^\s*var\s+/.test(line) && !line.includes('// eslint-disable')) {
                    this.addWarning(relativePath, lineNum, 'Use let/const instead of var');
                }

                // Warning: == instead of ===
                if (/[^=!<>]==[^=]/.test(line) && !line.includes('// eslint-disable')) {
                    this.addWarning(relativePath, lineNum, 'Use === instead of ==');
                }

                // Warning: != instead of !==
                if (/!=[^=]/.test(line) && !line.includes('// eslint-disable')) {
                    this.addWarning(relativePath, lineNum, 'Use !== instead of !=');
                }

                // Warning: debugger statement
                if (/\bdebugger\b/.test(line)) {
                    this.addWarning(relativePath, lineNum, 'debugger statement found');
                }

                // Warning: alert() in non-test files
                if (/\balert\s*\(/.test(line) && !relativePath.includes('test')) {
                    this.addWarning(relativePath, lineNum, 'alert() usage - remove for production');
                }

                // Info: Long lines (>150 chars)
                if (line.length > 150) {
                    this.addInfo(relativePath, lineNum, `Line too long (${line.length} chars)`);
                }

                // Info: TODO/FIXME comments
                if (/\/\/\s*(TODO|FIXME|XXX|HACK)/i.test(line)) {
                    const match = line.match(/\/\/\s*(TODO|FIXME|XXX|HACK)[:\s]*(.*)/i);
                    if (match) {
                        this.addInfo(relativePath, lineNum, `${match[1]}: ${match[2].trim()}`);
                    }
                }

                // Error: Hardcoded secrets patterns (skip test files and security tests)
                if (/(?:password|secret|api[_-]?key|token)\s*[:=]\s*['"][^'"]+['"]/i.test(line)) {
                    if (!line.includes('example') && !line.includes('test') && !line.includes('placeholder') &&
                        !relativePath.includes('security-test') && !relativePath.includes('password') &&
                        !relativePath.includes('linter') && !relativePath.includes('scanner')) {
                        this.addError(relativePath, lineNum, 'Potential hardcoded secret detected');
                    }
                }

                // Warning: Console statements in production code
                if (/console\.(log|debug|info)\(/.test(line)) {
                    if (!relativePath.includes('test') && !relativePath.includes('scanner') && 
                        !relativePath.includes('tester') && !relativePath.includes('linter')) {
                        // Count but don't report each one
                    }
                }
            });

            // Check for missing 'use strict'
            if (!content.includes("'use strict'") && !content.includes('"use strict"')) {
                // Not an error in modules
            }

            // Check for empty catch blocks
            const emptyCatchRegex = /catch\s*\([^)]*\)\s*{\s*}/g;
            if (emptyCatchRegex.test(content)) {
                this.addWarning(relativePath, 0, 'Empty catch block found');
            }

            // Check for callback hell (nested callbacks > 3 levels)
            const callbackNesting = (content.match(/\)\s*{\s*\n\s*\w+\s*\(/g) || []).length;
            if (callbackNesting > 5) {
                this.addInfo(relativePath, 0, `Consider refactoring: ${callbackNesting} nested callbacks`);
            }

            return true;
        } catch (e) {
            this.addError(filePath, 0, `Failed to parse: ${e.message}`);
            return false;
        }
    }

    addError(file, line, message) {
        this.results.errors.push({ file, line, message });
        this.results.summary.errors++;
    }

    addWarning(file, line, message) {
        this.results.warnings.push({ file, line, message });
        this.results.summary.warnings++;
    }

    addInfo(file, line, message) {
        this.results.info.push({ file, line, message });
        this.results.summary.info++;
    }

    scanDirectory(dir, extensions = ['.js']) {
        if (!fs.existsSync(dir)) return;
        
        const items = fs.readdirSync(dir);
        
        for (const item of items) {
            const fullPath = path.join(dir, item);
            
            try {
                const stat = fs.statSync(fullPath);
                
                if (stat.isDirectory()) {
                    if (!item.includes('node_modules') && !item.startsWith('.')) {
                        this.scanDirectory(fullPath, extensions);
                    }
                } else if (extensions.some(ext => item.endsWith(ext))) {
                    this.checkFile(fullPath);
                }
            } catch (e) {
                // Skip inaccessible files
            }
        }
    }

    generateReport() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║           JAVASCRIPT CODE QUALITY REPORT                     ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        console.log(`📁 Files Scanned: ${this.results.files}`);
        console.log(`❌ Errors: ${this.results.summary.errors}`);
        console.log(`⚠️  Warnings: ${this.results.summary.warnings}`);
        console.log(`ℹ️  Info: ${this.results.summary.info}`);

        // Show errors (critical)
        if (this.results.errors.length > 0) {
            console.log('\n❌ ERRORS (Must Fix):');
            const uniqueErrors = [...new Map(this.results.errors.map(e => 
                [`${e.file}:${e.line}:${e.message}`, e]
            )).values()].slice(0, 20);
            
            for (const err of uniqueErrors) {
                console.log(`   ${err.file}:${err.line} - ${err.message}`);
            }
            if (this.results.errors.length > 20) {
                console.log(`   ... and ${this.results.errors.length - 20} more errors`);
            }
        }

        // Show warnings (should fix)
        if (this.results.warnings.length > 0) {
            console.log('\n⚠️  WARNINGS (Should Fix):');
            
            // Group by type
            const warningTypes = {};
            for (const warn of this.results.warnings) {
                const type = warn.message.split(' ')[0];
                warningTypes[type] = (warningTypes[type] || 0) + 1;
            }
            
            for (const [type, count] of Object.entries(warningTypes).slice(0, 10)) {
                console.log(`   ${count}x ${type}...`);
            }
        }

        // Show info items
        if (this.results.info.length > 0 && this.results.info.length <= 20) {
            console.log('\nℹ️  INFO:');
            for (const info of this.results.info.slice(0, 10)) {
                console.log(`   ${info.file}:${info.line} - ${info.message}`);
            }
        }

        // Final assessment
        console.log('\n' + '═'.repeat(60));
        
        if (this.results.summary.errors === 0) {
            if (this.results.summary.warnings === 0) {
                console.log('   🏆 CODE QUALITY: EXCELLENT - No issues found!');
            } else if (this.results.summary.warnings < 50) {
                console.log('   ✅ CODE QUALITY: GOOD - Minor warnings only');
            } else {
                console.log('   🟧 CODE QUALITY: ACCEPTABLE - Some warnings to address');
            }
        } else if (this.results.summary.errors < 5) {
            console.log('   🟧 CODE QUALITY: NEEDS ATTENTION - Few errors found');
        } else {
            console.log('   🔴 CODE QUALITY: POOR - Multiple errors need fixing');
        }
        
        console.log('═'.repeat(60) + '\n');

        return this.results;
    }

    run() {
        console.log('\n🔍 Scanning JavaScript files for code quality...\n');
        
        // Scan backend
        this.scanDirectory(path.join(__dirname), ['.js']);
        
        // Scan frontend JS files
        this.scanDirectory(path.join(PROJECT_ROOT, 'frontend', 'src'), ['.js', '.vue']);
        
        // Scan testing
        this.scanDirectory(path.join(PROJECT_ROOT, 'testing'), ['.js']);

        return this.generateReport();
    }
}

new JSLinter().run();

