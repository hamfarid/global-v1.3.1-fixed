#!/usr/bin/env node

/**
 * Systematic Module Tester
 * Tests all modules in the project one by one
 */

const http = require('http');
const https = require('https');
const path = require('path');
const fs = require('fs');

const BASE_URL = 'http://localhost:1005';

class ModuleTester {
    constructor() {
        this.results = {
            modules: {},
            summary: { total: 0, passed: 0, failed: 0 }
        };
    }

    async request(url, options = {}) {
        return new Promise((resolve, reject) => {
            const urlObj = new URL(url);
            const protocol = urlObj.protocol === 'https:' ? https : http;
            
            const req = protocol.request({
                hostname: urlObj.hostname,
                port: urlObj.port,
                path: urlObj.pathname + urlObj.search,
                method: options.method || 'GET',
                headers: options.headers || {},
                timeout: 10000
            }, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => resolve({ status: res.statusCode, body: data, headers: res.headers }));
            });
            
            req.on('error', reject);
            req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
            if (options.body) req.write(options.body);
            req.end();
        });
    }

    log(module, test, passed, message) {
        const icon = passed ? '✅' : '❌';
        console.log(`   ${icon} ${test}: ${message}`);
        
        if (!this.results.modules[module]) {
            this.results.modules[module] = { tests: [], passed: 0, failed: 0 };
        }
        
        this.results.modules[module].tests.push({ test, passed, message });
        this.results.summary.total++;
        
        if (passed) {
            this.results.modules[module].passed++;
            this.results.summary.passed++;
        } else {
            this.results.modules[module].failed++;
            this.results.summary.failed++;
        }
    }

    async testModule1_BackendServer() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║          MODULE 1: BACKEND SERVER                            ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        // Test 1: Health endpoint
        try {
            const res = await this.request(`${BASE_URL}/health`);
            const data = JSON.parse(res.body);
            this.log('backend', 'Health Endpoint', res.status === 200 && data.status === 'ok', 
                `Status ${res.status}, status: ${data.status}`);
        } catch (e) {
            this.log('backend', 'Health Endpoint', false, e.message);
        }

        // Test 2: API Health
        try {
            const res = await this.request(`${BASE_URL}/api/health`);
            this.log('backend', 'API Health', res.status === 200, `Status ${res.status}`);
        } catch (e) {
            this.log('backend', 'API Health', false, e.message);
        }

        // Test 3: Security Headers
        try {
            const res = await this.request(`${BASE_URL}/health`);
            const xfo = res.headers['x-frame-options'] === 'DENY';
            const xcto = res.headers['x-content-type-options'] === 'nosniff';
            const noPoweredBy = !res.headers['x-powered-by'];
            this.log('backend', 'X-Frame-Options', xfo, res.headers['x-frame-options'] || 'missing');
            this.log('backend', 'X-Content-Type-Options', xcto, res.headers['x-content-type-options'] || 'missing');
            this.log('backend', 'X-Powered-By Removed', noPoweredBy, noPoweredBy ? 'removed' : 'exposed');
        } catch (e) {
            this.log('backend', 'Security Headers', false, e.message);
        }

        // Test 4: Tests API
        try {
            const res = await this.request(`${BASE_URL}/api/tests`);
            const data = JSON.parse(res.body);
            this.log('backend', 'Tests API', data.success && data.tests.length > 0, 
                `${data.tests.length} tests available`);
        } catch (e) {
            this.log('backend', 'Tests API', false, e.message);
        }

        // Test 5: Monitoring Stats
        try {
            const res = await this.request(`${BASE_URL}/api/monitoring/stats`);
            const data = JSON.parse(res.body);
            this.log('backend', 'Monitoring Stats', data.success, `${data.stats?.totalLogs || 0} logs`);
        } catch (e) {
            this.log('backend', 'Monitoring Stats', false, e.message);
        }

        // Test 6: VPN Status
        try {
            const res = await this.request(`${BASE_URL}/api/vpn/status`);
            const data = JSON.parse(res.body);
            this.log('backend', 'VPN Status', data.success, `Connected: ${data.status?.connected || false}`);
        } catch (e) {
            this.log('backend', 'VPN Status', false, e.message);
        }

        // Test 7: Comparison API
        try {
            const res = await this.request(`${BASE_URL}/api/comparison/all`);
            const data = JSON.parse(res.body);
            this.log('backend', 'Comparison API', data.success, `${data.comparisons?.length || 0} comparisons`);
        } catch (e) {
            this.log('backend', 'Comparison API', false, e.message);
        }

        // Test 8: Reports API
        try {
            const res = await this.request(`${BASE_URL}/api/reports`);
            const data = JSON.parse(res.body);
            this.log('backend', 'Reports API', data.success, `${data.reports?.length || data.total || 0} reports`);
        } catch (e) {
            this.log('backend', 'Reports API', false, e.message);
        }

        // Test 9: Test Runs API
        try {
            const res = await this.request(`${BASE_URL}/api/test-runs`);
            const data = JSON.parse(res.body);
            this.log('backend', 'Test Runs API', data.success, `${Object.keys(data.data || {}).length} runs`);
        } catch (e) {
            this.log('backend', 'Test Runs API', false, e.message);
        }

        // Test 10: 404 Handler
        try {
            const res = await this.request(`${BASE_URL}/api/nonexistent-endpoint`);
            this.log('backend', '404 Handler', res.status === 404, `Returns ${res.status}`);
        } catch (e) {
            this.log('backend', '404 Handler', false, e.message);
        }
    }

    async testModule2_Database() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║          MODULE 2: DATABASE                                  ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        const dbPath = path.join(__dirname, 'database', 'testing-dashboard.db');
        const schemaPath = path.join(__dirname, 'database', 'schema.sql');

        // Test 1: Database file exists
        const dbExists = fs.existsSync(dbPath);
        this.log('database', 'Database File', dbExists, dbPath);

        // Test 2: Schema file exists
        const schemaExists = fs.existsSync(schemaPath);
        this.log('database', 'Schema File', schemaExists, schemaPath);

        // Test 3: Check schema content
        if (schemaExists) {
            const schema = fs.readFileSync(schemaPath, 'utf8');
            const tables = ['test_runs', 'test_results', 'analysis_runs', 'playwright_tests', 
                           'test_statistics', 'issues_found', 'user_sessions', 'session_tokens',
                           'audit_logs', 'security_events', 'user_activity', 'login_attempts'];
            
            for (const table of tables) {
                const hasTable = schema.includes(`CREATE TABLE IF NOT EXISTS ${table}`);
                this.log('database', `Table: ${table}`, hasTable, hasTable ? 'defined' : 'missing');
            }
        }
    }

    async testModule3_APIRoutes() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║          MODULE 3: API ROUTES                                ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        const routes = [
            { method: 'GET', path: '/api/tests', name: 'List Tests' },
            { method: 'GET', path: '/api/reports', name: 'List Reports' },
            { method: 'GET', path: '/api/monitoring/logs', name: 'Monitoring Logs' },
            { method: 'GET', path: '/api/monitoring/metrics', name: 'Monitoring Metrics' },
            { method: 'GET', path: '/api/analysis/reports', name: 'Analysis Reports' },
            { method: 'GET', path: '/api/errors/stats', name: 'Error Stats' },
            { method: 'GET', path: '/api/errors/recent', name: 'Recent Errors' }
        ];

        for (const route of routes) {
            try {
                const res = await this.request(`${BASE_URL}${route.path}`, { method: route.method });
                this.log('api-routes', `${route.method} ${route.path}`, res.status === 200, 
                    `${route.name}: ${res.status}`);
            } catch (e) {
                this.log('api-routes', `${route.method} ${route.path}`, false, e.message);
            }
        }
    }

    async testModule4_SecurityTests() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║          MODULE 4: SECURITY TESTS                            ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        const securityTestDir = path.join(__dirname, 'security-tests', 'advanced');
        const securityTests = [
            'session-hijacking-test.js',
            'token-theft-detection-test.js',
            'cookie-security-audit-test.js',
            'input-sanitization-test.js',
            'file-upload-security-test.js',
            'information-disclosure-test.js',
            'clickjacking-protection-test.js',
            'http-method-override-test.js',
            'password-policy-test.js',
            'xss-test.js',
            'csrf-test.js',
            'cors-test.js'
        ];

        for (const test of securityTests) {
            const testPath = path.join(securityTestDir, test);
            const exists = fs.existsSync(testPath);
            this.log('security', test, exists, exists ? 'exists' : 'missing');
        }
    }

    async testModule5_Analyzers() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║          MODULE 5: ANALYZERS                                 ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        const analyzersDir = path.join(__dirname, 'analyzers');
        const analyzers = [
            'dns-analyzer.js',
            'ip-analyzer.js',
            'ssl-analyzer.js',
            'performance-analyzer.js',
            'security-analyzer.js',
            'tech-analyzer.js'
        ];

        for (const analyzer of analyzers) {
            const analyzerPath = path.join(analyzersDir, analyzer);
            const exists = fs.existsSync(analyzerPath);
            this.log('analyzers', analyzer, exists, exists ? 'exists' : 'missing');
        }
    }

    async testModule6_Utilities() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║          MODULE 6: UTILITIES                                 ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        const utilsDir = path.join(__dirname, 'utils');
        const utils = [
            'error-logger.js',
            'intelligent-report-generator.js'
        ];

        for (const util of utils) {
            const utilPath = path.join(utilsDir, util);
            const exists = fs.existsSync(utilPath);
            this.log('utilities', util, exists, exists ? 'exists' : 'missing');
        }

        // Test middleware
        const middlewareDir = path.join(__dirname, 'middleware');
        const errorHandler = path.join(middlewareDir, 'error-handler.js');
        this.log('utilities', 'error-handler.js', fs.existsSync(errorHandler), 
            fs.existsSync(errorHandler) ? 'exists' : 'missing');
    }

    printSummary() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║                    TEST SUMMARY                              ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');

        for (const [module, data] of Object.entries(this.results.modules)) {
            const pct = Math.round((data.passed / (data.passed + data.failed)) * 100);
            const icon = pct === 100 ? '✅' : pct >= 80 ? '🟧' : '❌';
            console.log(`   ${icon} ${module}: ${data.passed}/${data.passed + data.failed} passed (${pct}%)`);
        }

        console.log('\n   ─────────────────────────────────────────────');
        const totalPct = Math.round((this.results.summary.passed / this.results.summary.total) * 100);
        console.log(`   📊 TOTAL: ${this.results.summary.passed}/${this.results.summary.total} passed (${totalPct}%)\n`);
    }

    async runAll() {
        console.log('\n🚀 Starting Systematic Module Testing...\n');
        
        await this.testModule1_BackendServer();
        await this.testModule2_Database();
        await this.testModule3_APIRoutes();
        await this.testModule4_SecurityTests();
        await this.testModule5_Analyzers();
        await this.testModule6_Utilities();
        
        this.printSummary();
        
        return this.results;
    }
}

// Run tests
new ModuleTester().runAll().catch(console.error);

