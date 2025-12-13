#!/usr/bin/env node

/**
 * Comprehensive Project Scanner
 * Scans every file, function, and component to identify missing items
 */

const fs = require('fs');
const path = require('path');
const http = require('http');

const PROJECT_ROOT = path.join(__dirname, '..');
const BACKEND_ROOT = __dirname;

class ComprehensiveScanner {
    constructor() {
        this.results = {
            timestamp: new Date().toISOString(),
            summary: { total: 0, passed: 0, failed: 0, warnings: 0, missing: [] },
            modules: {},
            files: { scanned: 0, issues: [] },
            functions: { found: 0, tested: 0 },
            dependencies: { ok: [], outdated: [], vulnerable: [] },
            database: { tables: [], missing: [] },
            routes: { defined: [], missing: [], untested: [] },
            env: { required: [], missing: [], present: [] },
            security: { headers: [], issues: [] }
        };
    }

    log(category, item, status, message) {
        const icon = status === 'pass' ? '✅' : status === 'fail' ? '❌' : status === 'warn' ? '⚠️' : 'ℹ️';
        console.log(`   ${icon} [${category}] ${item}: ${message}`);
        
        this.results.summary.total++;
        if (status === 'pass') this.results.summary.passed++;
        else if (status === 'fail') {
            this.results.summary.failed++;
            this.results.summary.missing.push({ category, item, message });
        }
        else if (status === 'warn') this.results.summary.warnings++;
    }

    // ===== SCAN BACKEND FILES =====
    async scanBackendFiles() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║          SCANNING BACKEND FILES                              ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        const requiredFiles = [
            { path: 'server.js', name: 'Main Server' },
            { path: 'all-tests-config.js', name: 'Tests Config' },
            { path: 'monitoring.js', name: 'Monitoring' },
            { path: 'comparison.js', name: 'Comparison' },
            { path: 'vpn-handler.js', name: 'VPN Handler' },
            { path: 'test-runner.js', name: 'Test Runner' },
            { path: 'package.json', name: 'Package JSON' },
            { path: 'middleware/error-handler.js', name: 'Error Handler' },
            { path: 'utils/error-logger.js', name: 'Error Logger' },
            { path: 'utils/intelligent-report-generator.js', name: 'Report Generator' },
            { path: 'database/db.js', name: 'Database Module' },
            { path: 'database/schema.sql', name: 'Database Schema' },
            { path: 'routes/session-management.js', name: 'Session Routes' },
            { path: 'analyzers/dns-analyzer.js', name: 'DNS Analyzer' },
            { path: 'analyzers/ip-analyzer.js', name: 'IP Analyzer' },
            { path: 'analyzers/ssl-analyzer.js', name: 'SSL Analyzer' },
            { path: 'analyzers/performance-analyzer.js', name: 'Performance Analyzer' },
            { path: 'analyzers/security-analyzer.js', name: 'Security Analyzer' },
            { path: 'analyzers/tech-analyzer.js', name: 'Tech Analyzer' }
        ];

        for (const file of requiredFiles) {
            const fullPath = path.join(BACKEND_ROOT, file.path);
            if (fs.existsSync(fullPath)) {
                const stats = fs.statSync(fullPath);
                this.log('backend', file.name, 'pass', `${file.path} (${stats.size} bytes)`);
                this.results.files.scanned++;
            } else {
                this.log('backend', file.name, 'fail', `MISSING: ${file.path}`);
            }
        }
    }

    // ===== SCAN SECURITY TESTS =====
    async scanSecurityTests() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║          SCANNING SECURITY TESTS                             ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        const securityTests = [
            'basic-security-test.js',
            'username-enumeration-test.js',
            'password-brute-force-test.js',
            'database-penetration-test.js',
            'advanced/xss-test.js',
            'advanced/csrf-test.js',
            'advanced/cors-test.js',
            'advanced/session-test.js',
            'advanced/api-rate-limit-test.js',
            'advanced/security-headers-test.js',
            'advanced/authorization-rbac-test.js',
            'advanced/jwt-security-test.js',
            'advanced/session-hijacking-test.js',
            'advanced/token-theft-detection-test.js',
            'advanced/cookie-security-audit-test.js',
            'advanced/input-sanitization-test.js',
            'advanced/file-upload-security-test.js',
            'advanced/information-disclosure-test.js',
            'advanced/clickjacking-protection-test.js',
            'advanced/http-method-override-test.js',
            'advanced/password-policy-test.js'
        ];

        const securityDir = path.join(BACKEND_ROOT, 'security-tests');
        for (const test of securityTests) {
            const fullPath = path.join(securityDir, test);
            if (fs.existsSync(fullPath)) {
                this.log('security', test, 'pass', 'exists');
            } else {
                this.log('security', test, 'fail', 'MISSING');
            }
        }
    }

    // ===== SCAN DATABASE =====
    async scanDatabase() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║          SCANNING DATABASE                                   ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        const schemaPath = path.join(BACKEND_ROOT, 'database', 'schema.sql');
        const dbPath = path.join(BACKEND_ROOT, 'database', 'test_results.db');

        // Check schema file
        if (fs.existsSync(schemaPath)) {
            const schema = fs.readFileSync(schemaPath, 'utf8');
            
            const requiredTables = [
                'test_runs', 'test_results', 'analysis_runs', 'playwright_tests',
                'test_statistics', 'issues_found', 'user_sessions', 'session_tokens',
                'audit_logs', 'security_events', 'user_activity', 'login_attempts'
            ];

            for (const table of requiredTables) {
                if (schema.includes(`CREATE TABLE IF NOT EXISTS ${table}`)) {
                    this.log('database', `Table: ${table}`, 'pass', 'defined in schema');
                    this.results.database.tables.push(table);
                } else {
                    this.log('database', `Table: ${table}`, 'fail', 'MISSING from schema');
                    this.results.database.missing.push(table);
                }
            }

            // Check views
            const views = ['recent_test_runs', 'test_summary', 'open_issues', 'recent_user_sessions'];
            for (const view of views) {
                if (schema.includes(`CREATE VIEW IF NOT EXISTS ${view}`) || schema.includes(`CREATE VIEW ${view}`)) {
                    this.log('database', `View: ${view}`, 'pass', 'defined');
                } else {
                    this.log('database', `View: ${view}`, 'warn', 'not found');
                }
            }

            // Check triggers
            const triggers = ['log_session_creation', 'log_session_invalidation'];
            for (const trigger of triggers) {
                if (schema.includes(trigger)) {
                    this.log('database', `Trigger: ${trigger}`, 'pass', 'defined');
                } else {
                    this.log('database', `Trigger: ${trigger}`, 'warn', 'not found');
                }
            }
        } else {
            this.log('database', 'Schema File', 'fail', 'MISSING');
        }

        // Check database file
        if (fs.existsSync(dbPath)) {
            const stats = fs.statSync(dbPath);
            this.log('database', 'Database File', 'pass', `${(stats.size / 1024).toFixed(1)} KB`);
        } else {
            this.log('database', 'Database File', 'warn', 'Not initialized yet');
        }
    }

    // ===== SCAN API ROUTES =====
    async scanAPIRoutes() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║          SCANNING API ROUTES                                 ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        const routes = [
            { method: 'GET', path: '/health' },
            { method: 'GET', path: '/api/health' },
            { method: 'GET', path: '/api/tests' },
            { method: 'GET', path: '/api/reports' },
            { method: 'GET', path: '/api/test-runs' },
            { method: 'GET', path: '/api/monitoring/logs' },
            { method: 'GET', path: '/api/monitoring/stats' },
            { method: 'GET', path: '/api/monitoring/metrics' },
            { method: 'GET', path: '/api/vpn/status' },
            { method: 'GET', path: '/api/comparison/all' },
            { method: 'GET', path: '/api/analysis/reports' },
            { method: 'GET', path: '/api/errors/stats' },
            { method: 'GET', path: '/api/errors/recent' }
        ];

        for (const route of routes) {
            try {
                const response = await this.httpRequest(`http://localhost:1005${route.path}`);
                if (response.status === 200) {
                    this.log('routes', `${route.method} ${route.path}`, 'pass', `${response.status}`);
                    this.results.routes.defined.push(route.path);
                } else {
                    this.log('routes', `${route.method} ${route.path}`, 'warn', `${response.status}`);
                }
            } catch (e) {
                this.log('routes', `${route.method} ${route.path}`, 'fail', e.message);
                this.results.routes.untested.push(route.path);
            }
        }
    }

    // ===== SCAN FRONTEND =====
    async scanFrontend() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║          SCANNING FRONTEND                                   ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        const frontendDir = path.join(PROJECT_ROOT, 'frontend');
        const requiredFiles = [
            { path: 'package.json', name: 'Package JSON' },
            { path: 'vite.config.js', name: 'Vite Config' },
            { path: 'index.html', name: 'Index HTML' },
            { path: 'src/App.vue', name: 'App Component' },
            { path: 'src/main.js', name: 'Main JS' },
            { path: 'src/components/Footer.vue', name: 'Footer Component' },
            { path: 'src/components/ErrorPages.vue', name: 'ErrorPages Component' },
            { path: 'src/components/MonitoringTab.vue', name: 'MonitoringTab Component' },
            { path: 'src/components/ComparisonTab.vue', name: 'ComparisonTab Component' },
            { path: 'src/components/ExportButton.vue', name: 'ExportButton Component' }
        ];

        for (const file of requiredFiles) {
            const fullPath = path.join(frontendDir, file.path);
            if (fs.existsSync(fullPath)) {
                const stats = fs.statSync(fullPath);
                this.log('frontend', file.name, 'pass', `${file.path} (${stats.size} bytes)`);
            } else {
                this.log('frontend', file.name, 'fail', `MISSING: ${file.path}`);
            }
        }
    }

    // ===== SCAN DEPENDENCIES =====
    async scanDependencies() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║          SCANNING DEPENDENCIES                               ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        // Backend dependencies
        const backendPkg = path.join(BACKEND_ROOT, 'package.json');
        if (fs.existsSync(backendPkg)) {
            const pkg = JSON.parse(fs.readFileSync(backendPkg, 'utf8'));
            const deps = Object.keys(pkg.dependencies || {});
            
            for (const dep of deps) {
                const depPath = path.join(BACKEND_ROOT, 'node_modules', dep);
                if (fs.existsSync(depPath)) {
                    this.log('deps', `Backend: ${dep}`, 'pass', pkg.dependencies[dep]);
                    this.results.dependencies.ok.push(dep);
                } else {
                    this.log('deps', `Backend: ${dep}`, 'fail', 'NOT INSTALLED');
                }
            }
        }

        // Frontend dependencies
        const frontendPkg = path.join(PROJECT_ROOT, 'frontend', 'package.json');
        if (fs.existsSync(frontendPkg)) {
            const pkg = JSON.parse(fs.readFileSync(frontendPkg, 'utf8'));
            const deps = Object.keys(pkg.dependencies || {});
            
            for (const dep of deps) {
                const depPath = path.join(PROJECT_ROOT, 'frontend', 'node_modules', dep);
                if (fs.existsSync(depPath)) {
                    this.log('deps', `Frontend: ${dep}`, 'pass', pkg.dependencies[dep]);
                } else {
                    this.log('deps', `Frontend: ${dep}`, 'fail', 'NOT INSTALLED');
                }
            }
        }
    }

    // ===== SCAN ENV FILES =====
    async scanEnvFiles() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║          SCANNING ENVIRONMENT CONFIG                         ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        const envFiles = [
            { path: path.join(BACKEND_ROOT, '.env'), name: 'Backend .env' },
            { path: path.join(BACKEND_ROOT, '.env.example'), name: 'Backend .env.example' },
            { path: path.join(PROJECT_ROOT, 'frontend', '.env'), name: 'Frontend .env' },
            { path: path.join(PROJECT_ROOT, 'frontend', '.env.local'), name: 'Frontend .env.local' }
        ];

        for (const env of envFiles) {
            if (fs.existsSync(env.path)) {
                this.log('env', env.name, 'pass', 'exists');
                this.results.env.present.push(env.name);
            } else {
                this.log('env', env.name, 'warn', 'not found (optional)');
            }
        }

        // Check required env vars from server.js
        const requiredEnvVars = ['PORT', 'NODE_ENV'];
        for (const envVar of requiredEnvVars) {
            if (process.env[envVar]) {
                this.log('env', envVar, 'pass', process.env[envVar]);
            } else {
                this.log('env', envVar, 'info', 'using default');
            }
        }
    }

    // ===== SCAN PLAYWRIGHT TESTS =====
    async scanPlaywrightTests() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║          SCANNING PLAYWRIGHT TESTS                           ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        const playwrightDir = path.join(BACKEND_ROOT, 'playwright', 'tests');
        const testingDir = path.join(PROJECT_ROOT, 'testing');

        const playwrightTests = [
            'home.spec.js',
            'api.spec.js',
            'console-errors.spec.js',
            'accessibility.spec.js',
            'dashboard-flow.spec.js'
        ];

        for (const test of playwrightTests) {
            const path1 = path.join(playwrightDir, test);
            const path2 = path.join(testingDir, test);
            
            if (fs.existsSync(path1) || fs.existsSync(path2)) {
                this.log('playwright', test, 'pass', 'exists');
            } else {
                this.log('playwright', test, 'warn', 'not found');
            }
        }

        // Check playwright config
        const configPath = path.join(testingDir, 'playwright.config.js');
        if (fs.existsSync(configPath)) {
            this.log('playwright', 'playwright.config.js', 'pass', 'exists');
        } else {
            this.log('playwright', 'playwright.config.js', 'warn', 'not found');
        }
    }

    // ===== SCAN DOCKER =====
    async scanDocker() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║          SCANNING DOCKER CONFIGURATION                       ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        const dockerFiles = [
            { path: path.join(PROJECT_ROOT, 'docker-compose.yml'), name: 'docker-compose.yml' },
            { path: path.join(BACKEND_ROOT, 'Dockerfile'), name: 'Backend Dockerfile' },
            { path: path.join(PROJECT_ROOT, 'frontend', 'Dockerfile'), name: 'Frontend Dockerfile' }
        ];

        for (const file of dockerFiles) {
            if (fs.existsSync(file.path)) {
                this.log('docker', file.name, 'pass', 'exists');
            } else {
                this.log('docker', file.name, 'warn', 'not found');
            }
        }
    }

    // ===== HTTP REQUEST HELPER =====
    httpRequest(url) {
        return new Promise((resolve, reject) => {
            const req = http.request(url, { timeout: 5000 }, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => resolve({ status: res.statusCode, body: data }));
            });
            req.on('error', reject);
            req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
            req.end();
        });
    }

    // ===== GENERATE REPORT =====
    generateReport() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║                    SCAN SUMMARY                              ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        const { total, passed, failed, warnings, missing } = this.results.summary;
        const passRate = Math.round((passed / total) * 100);

        console.log(`   📊 Total Checks: ${total}`);
        console.log(`   ✅ Passed: ${passed} (${passRate}%)`);
        console.log(`   ❌ Failed: ${failed}`);
        console.log(`   ⚠️  Warnings: ${warnings}`);

        if (missing.length > 0) {
            console.log('\n   🔴 MISSING ITEMS:');
            for (const item of missing) {
                console.log(`      - [${item.category}] ${item.item}: ${item.message}`);
            }
        }

        // Calculate completion percentage
        const completion = Math.round(((total - failed) / total) * 100);
        console.log(`\n   🎯 Project Completion: ${completion}%`);

        if (completion >= 95) {
            console.log('   🏆 Status: PRODUCTION READY\n');
        } else if (completion >= 80) {
            console.log('   🟧 Status: ALMOST READY\n');
        } else {
            console.log('   🔴 Status: NEEDS WORK\n');
        }

        // Save report
        const reportPath = path.join(BACKEND_ROOT, 'reports', 'comprehensive-scan', 
            `full-scan-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
        
        if (!fs.existsSync(path.dirname(reportPath))) {
            fs.mkdirSync(path.dirname(reportPath), { recursive: true });
        }
        
        fs.writeFileSync(reportPath, JSON.stringify(this.results, null, 2));
        console.log(`   📄 Report saved: ${reportPath}\n`);

        return this.results;
    }

    // ===== RUN ALL SCANS =====
    async runAll() {
        console.log('\n🔍 COMPREHENSIVE PROJECT SCANNER\n');
        console.log('=' .repeat(60));

        await this.scanBackendFiles();
        await this.scanSecurityTests();
        await this.scanDatabase();
        await this.scanAPIRoutes();
        await this.scanFrontend();
        await this.scanDependencies();
        await this.scanEnvFiles();
        await this.scanPlaywrightTests();
        await this.scanDocker();

        return this.generateReport();
    }
}

// Run scanner
new ComprehensiveScanner().runAll().catch(console.error);

