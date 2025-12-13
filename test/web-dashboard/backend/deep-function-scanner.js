#!/usr/bin/env node

/**
 * Deep Function Scanner
 * Scans all JS files for functions, exports, and potential issues
 */

const fs = require('fs');
const path = require('path');

const BACKEND_ROOT = __dirname;
const PROJECT_ROOT = path.join(__dirname, '..');

class DeepFunctionScanner {
    constructor() {
        this.results = {
            files: [],
            functions: [],
            exports: [],
            issues: [],
            summary: { files: 0, functions: 0, exports: 0, issues: 0 }
        };
    }

    scanFile(filePath) {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const relativePath = path.relative(PROJECT_ROOT, filePath);
            
            // Count functions
            const functionPatterns = [
                /function\s+(\w+)\s*\(/g,           // function declarations
                /(\w+)\s*=\s*(?:async\s+)?function/g, // function expressions
                /(\w+)\s*=\s*(?:async\s+)?\([^)]*\)\s*=>/g, // arrow functions
                /(\w+)\s*:\s*(?:async\s+)?function/g, // object methods
                /async\s+(\w+)\s*\(/g               // async functions
            ];

            const functions = new Set();
            for (const pattern of functionPatterns) {
                let match;
                while ((match = pattern.exec(content)) !== null) {
                    if (match[1] && !['if', 'for', 'while', 'switch', 'catch'].includes(match[1])) {
                        functions.add(match[1]);
                    }
                }
            }

            // Count exports
            const exportPatterns = [
                /module\.exports\s*=\s*(\w+|{[^}]+})/g,
                /exports\.(\w+)\s*=/g,
                /export\s+(default\s+)?(\w+)/g,
                /export\s+{\s*([^}]+)\s*}/g
            ];

            const exports = new Set();
            for (const pattern of exportPatterns) {
                let match;
                while ((match = pattern.exec(content)) !== null) {
                    exports.add(match[1] || match[2] || 'default');
                }
            }

            // Check for potential issues
            const issues = [];
            
            // Unused imports
            const requirePattern = /(?:const|let|var)\s+(\w+)\s*=\s*require\(['"]/g;
            let match;
            while ((match = requirePattern.exec(content)) !== null) {
                const varName = match[1];
                const useCount = (content.match(new RegExp(`\\b${varName}\\b`, 'g')) || []).length;
                if (useCount <= 1) {
                    issues.push({ type: 'unused-import', variable: varName, file: relativePath });
                }
            }

            // console.log statements (except in specific files)
            if (!relativePath.includes('test') && !relativePath.includes('scanner') && !relativePath.includes('tester')) {
                const consoleLogs = (content.match(/console\.(log|error|warn)/g) || []).length;
                if (consoleLogs > 10) {
                    issues.push({ type: 'excessive-logging', count: consoleLogs, file: relativePath });
                }
            }

            // TODO comments
            const todos = (content.match(/\/\/\s*TODO|\/\*\s*TODO/gi) || []).length;
            if (todos > 0) {
                issues.push({ type: 'todo-found', count: todos, file: relativePath });
            }

            // FIXME comments
            const fixmes = (content.match(/\/\/\s*FIXME|\/\*\s*FIXME/gi) || []).length;
            if (fixmes > 0) {
                issues.push({ type: 'fixme-found', count: fixmes, file: relativePath });
            }

            this.results.files.push({
                path: relativePath,
                size: content.length,
                functions: [...functions],
                exports: [...exports],
                issues: issues
            });

            this.results.summary.files++;
            this.results.summary.functions += functions.size;
            this.results.summary.exports += exports.size;
            this.results.summary.issues += issues.length;

            return { functions: functions.size, exports: exports.size, issues: issues.length };
        } catch (e) {
            this.results.issues.push({ file: filePath, error: e.message });
            return null;
        }
    }

    scanDirectory(dir, extensions = ['.js']) {
        if (!fs.existsSync(dir)) return;
        
        const items = fs.readdirSync(dir);
        
        for (const item of items) {
            const fullPath = path.join(dir, item);
            const stat = fs.statSync(fullPath);
            
            if (stat.isDirectory()) {
                if (!item.includes('node_modules') && !item.startsWith('.')) {
                    this.scanDirectory(fullPath, extensions);
                }
            } else if (extensions.some(ext => item.endsWith(ext))) {
                this.scanFile(fullPath);
            }
        }
    }

    generateReport() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║           DEEP FUNCTION SCANNER REPORT                       ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        console.log('📊 SUMMARY:');
        console.log(`   📁 Files Scanned: ${this.results.summary.files}`);
        console.log(`   🔧 Functions Found: ${this.results.summary.functions}`);
        console.log(`   📤 Exports Found: ${this.results.summary.exports}`);
        console.log(`   ⚠️  Issues Found: ${this.results.summary.issues}`);

        // Top files by function count
        const topFiles = [...this.results.files]
            .sort((a, b) => b.functions.length - a.functions.length)
            .slice(0, 10);

        console.log('\n📈 TOP 10 FILES BY FUNCTION COUNT:');
        for (const file of topFiles) {
            console.log(`   ${file.functions.length.toString().padStart(3)} functions: ${file.path}`);
        }

        // Issues by type
        const issueTypes = {};
        for (const file of this.results.files) {
            for (const issue of file.issues) {
                issueTypes[issue.type] = (issueTypes[issue.type] || 0) + 1;
            }
        }

        if (Object.keys(issueTypes).length > 0) {
            console.log('\n⚠️  ISSUES BY TYPE:');
            for (const [type, count] of Object.entries(issueTypes)) {
                console.log(`   ${count.toString().padStart(3)} ${type}`);
            }
        }

        // List all TODO/FIXME
        const todoFiles = this.results.files.filter(f => 
            f.issues.some(i => i.type === 'todo-found' || i.type === 'fixme-found')
        );

        if (todoFiles.length > 0) {
            console.log('\n📝 FILES WITH TODO/FIXME:');
            for (const file of todoFiles) {
                const todoIssue = file.issues.find(i => i.type === 'todo-found');
                const fixmeIssue = file.issues.find(i => i.type === 'fixme-found');
                const counts = [];
                if (todoIssue) counts.push(`${todoIssue.count} TODOs`);
                if (fixmeIssue) counts.push(`${fixmeIssue.count} FIXMEs`);
                console.log(`   ${file.path}: ${counts.join(', ')}`);
            }
        }

        // Check for critical missing files
        console.log('\n🔍 CHECKING CRITICAL FILES:');
        const criticalFiles = [
            'backend/server.js',
            'backend/all-tests-config.js',
            'backend/database/db.js',
            'backend/database/schema.sql',
            'frontend/src/App.vue',
            'frontend/package.json',
            'docker-compose.yml'
        ];

        for (const file of criticalFiles) {
            const fullPath = path.join(PROJECT_ROOT, file);
            if (fs.existsSync(fullPath)) {
                console.log(`   ✅ ${file}`);
            } else {
                console.log(`   ❌ ${file} - MISSING`);
            }
        }

        // Final status
        const issueCount = this.results.summary.issues;
        console.log('\n' + '═'.repeat(60));
        if (issueCount === 0) {
            console.log('   🏆 STATUS: NO CRITICAL ISSUES FOUND');
        } else if (issueCount < 10) {
            console.log(`   🟧 STATUS: ${issueCount} MINOR ISSUES FOUND`);
        } else {
            console.log(`   🔴 STATUS: ${issueCount} ISSUES NEED ATTENTION`);
        }
        console.log('═'.repeat(60) + '\n');

        return this.results;
    }

    run() {
        console.log('\n🔍 Scanning project files...\n');
        
        // Scan backend
        this.scanDirectory(BACKEND_ROOT, ['.js']);
        
        // Scan frontend
        this.scanDirectory(path.join(PROJECT_ROOT, 'frontend', 'src'), ['.js', '.vue']);
        
        // Scan testing
        this.scanDirectory(path.join(PROJECT_ROOT, 'testing'), ['.js']);

        return this.generateReport();
    }
}

new DeepFunctionScanner().run();

