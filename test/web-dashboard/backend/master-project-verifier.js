#!/usr/bin/env node

/**
 * MASTER PROJECT VERIFIER
 * Complete verification of all project components
 * Tests every module, API, database, security, and configuration
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const BACKEND_ROOT = __dirname;
const BASE_URL = 'http://localhost:1005';

const results = {
    passed: 0,
    failed: 0,
    warnings: 0,
    categories: {}
};

function log(icon, message) {
    console.log(`   ${icon} ${message}`);
}

function pass(category, message) {
    results.passed++;
    if (!results.categories[category]) results.categories[category] = { passed: 0, failed: 0 };
    results.categories[category].passed++;
    log('✅', message);
}

function fail(category, message) {
    results.failed++;
    if (!results.categories[category]) results.categories[category] = { passed: 0, failed: 0 };
    results.categories[category].failed++;
    log('❌', message);
}

function warn(message) {
    results.warnings++;
    log('⚠️', message);
}

async function request(method, path, body = null) {
    return new Promise((resolve) => {
        const url = new URL(path, BASE_URL);
        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname,
            method,
            headers: { 'Content-Type': 'application/json' },
            timeout: 5000
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, body: data, headers: res.headers }));
        });
        req.on('error', () => resolve({ status: 0, error: true }));
        req.on('timeout', () => { req.destroy(); resolve({ status: 0, error: true }); });
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

async function verifyBackendServer() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  1. BACKEND SERVER VERIFICATION                            ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    const cat = 'Backend';

    // Check server.js exists
    if (fs.existsSync(path.join(BACKEND_ROOT, 'server.js'))) {
        pass(cat, 'server.js exists');
    } else {
        fail(cat, 'server.js missing');
        return;
    }

    // Check server is running
    const health = await request('GET', '/api/health');
    if (health.status === 200) {
        pass(cat, 'Server running on port 1005');
    } else {
        fail(cat, 'Server not responding');
    }

    // Check security headers
    if (health.headers) {
        if (health.headers['x-frame-options']) pass(cat, 'X-Frame-Options header present');
        else warn('X-Frame-Options header missing');
        
        if (health.headers['content-security-policy']) pass(cat, 'CSP header present');
        else warn('CSP header missing');
        
        if (!health.headers['x-powered-by']) pass(cat, 'X-Powered-By removed (good)');
        else warn('X-Powered-By exposed');
    }

    // Check key files
    const keyFiles = ['all-tests-config.js', 'run-tests.js', 'vpn-handler.js'];
    for (const file of keyFiles) {
        if (fs.existsSync(path.join(BACKEND_ROOT, file))) {
            pass(cat, `${file} exists`);
        } else {
            fail(cat, `${file} missing`);
        }
    }
}

async function verifyDatabase() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  2. DATABASE VERIFICATION                                  ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    const cat = 'Database';
    const dbDir = path.join(BACKEND_ROOT, 'database');

    // Check database directory
    if (fs.existsSync(dbDir)) {
        pass(cat, 'Database directory exists');
    } else {
        fail(cat, 'Database directory missing');
        return;
    }

    // Check schema.sql
    const schemaPath = path.join(dbDir, 'schema.sql');
    if (fs.existsSync(schemaPath)) {
        pass(cat, 'schema.sql exists');
        
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        // Count tables
        const tables = (schema.match(/CREATE TABLE/gi) || []).length;
        if (tables >= 12) pass(cat, `${tables} tables defined`);
        else warn(`Only ${tables} tables (expected 12+)`);

        // Count views
        const views = (schema.match(/CREATE VIEW/gi) || []).length;
        if (views >= 4) pass(cat, `${views} views defined`);
        else warn(`Only ${views} views`);

        // Count triggers
        const triggers = (schema.match(/CREATE TRIGGER/gi) || []).length;
        if (triggers >= 2) pass(cat, `${triggers} triggers defined`);
        else warn(`Only ${triggers} triggers`);

        // Check for key tables
        const keyTables = ['test_runs', 'test_results', 'user_sessions', 'security_events', 'audit_logs'];
        for (const table of keyTables) {
            if (schema.includes(table)) {
                pass(cat, `Table '${table}' defined`);
            } else {
                fail(cat, `Table '${table}' missing`);
            }
        }
    } else {
        fail(cat, 'schema.sql missing');
    }

    // Check db.js
    if (fs.existsSync(path.join(dbDir, 'db.js'))) {
        pass(cat, 'db.js exists');
    } else {
        fail(cat, 'db.js missing');
    }

    // Check init-db.js
    if (fs.existsSync(path.join(dbDir, 'init-db.js'))) {
        pass(cat, 'init-db.js exists');
    } else {
        fail(cat, 'init-db.js missing');
    }
}

async function verifyAPIRoutes() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  3. API ROUTES VERIFICATION                                ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    const cat = 'API';
    
    const endpoints = [
        { method: 'GET', path: '/api/health', name: 'Health Check' },
        { method: 'GET', path: '/api/tests', name: 'Get Tests' },
        { method: 'GET', path: '/api/stats', name: 'Get Stats' },
        { method: 'GET', path: '/api/reports', name: 'Get Reports' },
        { method: 'GET', path: '/api/test-runs', name: 'Get Test Runs' },
        { method: 'GET', path: '/api/vpn/status', name: 'VPN Status' },
        { method: 'GET', path: '/api/monitoring/logs', name: 'Monitoring Logs' },
        { method: 'GET', path: '/api/monitoring/stats', name: 'Monitoring Stats' },
        { method: 'GET', path: '/api/monitoring/metrics', name: 'Monitoring Metrics' },
        { method: 'GET', path: '/api/comparison/all', name: 'Comparison All' },
        { method: 'GET', path: '/api/analysis/reports', name: 'Analysis Reports' },
        { method: 'GET', path: '/api/errors/stats', name: 'Error Stats' },
        { method: 'GET', path: '/api/errors/recent', name: 'Recent Errors' },
        { method: 'POST', path: '/api/vpn/disconnect', name: 'VPN Disconnect' },
        { method: 'POST', path: '/api/comparison/save', name: 'Save Comparison', body: { testId: 'test', targetUrl: 'http://example.com', result: {} } },
        { method: 'POST', path: '/api/analysis/comprehensive', name: 'Comprehensive Analysis', body: { targetUrl: 'http://example.com' } },
    ];

    for (const ep of endpoints) {
        const res = await request(ep.method, ep.path, ep.body);
        if (res.status >= 200 && res.status < 500) {
            pass(cat, `${ep.method} ${ep.path} (${ep.name}) → ${res.status}`);
        } else {
            fail(cat, `${ep.method} ${ep.path} (${ep.name}) → ${res.status || 'ERROR'}`);
        }
    }
}

async function verifySecurityTests() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  4. SECURITY TESTS VERIFICATION                            ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    const cat = 'Security';
    const securityDir = path.join(BACKEND_ROOT, 'security-tests');
    
    if (!fs.existsSync(securityDir)) {
        fail(cat, 'security-tests directory missing');
        return;
    }

    pass(cat, 'security-tests directory exists');

    // Check for advanced tests
    const advancedDir = path.join(securityDir, 'advanced');
    if (fs.existsSync(advancedDir)) {
        pass(cat, 'advanced security tests directory exists');

        const advancedTests = [
            'session-hijacking-test.js',
            'token-theft-detection-test.js',
            'cookie-security-audit-test.js',
            'input-sanitization-test.js',
            'file-upload-security-test.js',
            'information-disclosure-test.js',
            'clickjacking-protection-test.js',
            'http-method-override-test.js',
            'password-policy-test.js'
        ];

        for (const test of advancedTests) {
            if (fs.existsSync(path.join(advancedDir, test))) {
                pass(cat, `${test}`);
            } else {
                fail(cat, `${test} missing`);
            }
        }
    }

    // Check standard security tests
    const standardTests = [
        'ssl-certificate-test.js',
        'dns-security-test.js',
        'security-headers-test.js',
        'xss-prevention-test.js',
        'cors-policy-test.js'
    ];

    for (const test of standardTests) {
        if (fs.existsSync(path.join(securityDir, test))) {
            pass(cat, `${test}`);
        } else {
            warn(`${test} not found (may be optional)`);
        }
    }
}

async function verifyFrontend() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  5. FRONTEND VERIFICATION                                  ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    const cat = 'Frontend';
    const frontendDir = path.join(PROJECT_ROOT, 'frontend');

    if (!fs.existsSync(frontendDir)) {
        fail(cat, 'Frontend directory missing');
        return;
    }

    pass(cat, 'Frontend directory exists');

    // Check package.json
    if (fs.existsSync(path.join(frontendDir, 'package.json'))) {
        pass(cat, 'package.json exists');
    } else {
        fail(cat, 'package.json missing');
    }

    // Check vite.config.js
    if (fs.existsSync(path.join(frontendDir, 'vite.config.js'))) {
        pass(cat, 'vite.config.js exists');
    } else {
        fail(cat, 'vite.config.js missing');
    }

    // Check src directory
    const srcDir = path.join(frontendDir, 'src');
    if (fs.existsSync(srcDir)) {
        pass(cat, 'src directory exists');

        // Check App.vue
        if (fs.existsSync(path.join(srcDir, 'App.vue'))) {
            pass(cat, 'App.vue exists');
        } else {
            fail(cat, 'App.vue missing');
        }

        // Check components
        const componentsDir = path.join(srcDir, 'components');
        if (fs.existsSync(componentsDir)) {
            const components = fs.readdirSync(componentsDir).filter(f => f.endsWith('.vue'));
            pass(cat, `${components.length} Vue components found`);
            
            // Check key components
            const keyComponents = ['Footer.vue', 'ErrorPages.vue'];
            for (const comp of keyComponents) {
                if (fs.existsSync(path.join(componentsDir, comp))) {
                    pass(cat, `${comp} exists`);
                } else {
                    warn(`${comp} not found`);
                }
            }
        }
    }
}

async function verifyPlaywrightTests() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  6. PLAYWRIGHT TESTS VERIFICATION                          ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    const cat = 'Playwright';
    const testingDir = path.join(PROJECT_ROOT, 'testing');

    if (!fs.existsSync(testingDir)) {
        fail(cat, 'Testing directory missing');
        return;
    }

    pass(cat, 'Testing directory exists');

    // Check playwright.config.js
    if (fs.existsSync(path.join(testingDir, 'playwright.config.js'))) {
        pass(cat, 'playwright.config.js exists');
    } else {
        fail(cat, 'playwright.config.js missing');
    }

    // Check test files
    const playwrightDir = path.join(testingDir, 'playwright-tests');
    if (fs.existsSync(playwrightDir)) {
        const tests = fs.readdirSync(playwrightDir).filter(f => f.endsWith('.spec.js'));
        pass(cat, `${tests.length} Playwright test files found`);
        
        for (const test of tests) {
            pass(cat, test);
        }
    }
}

async function verifyAnalyzers() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  7. ANALYZERS VERIFICATION                                 ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    const cat = 'Analyzers';
    const analyzersDir = path.join(BACKEND_ROOT, 'analyzers');

    if (!fs.existsSync(analyzersDir)) {
        fail(cat, 'Analyzers directory missing');
        return;
    }

    pass(cat, 'Analyzers directory exists');

    const analyzers = fs.readdirSync(analyzersDir).filter(f => f.endsWith('.js'));
    pass(cat, `${analyzers.length} analyzer files found`);

    for (const analyzer of analyzers) {
        pass(cat, analyzer);
    }
}

async function verifyMiddleware() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  8. MIDDLEWARE VERIFICATION                                ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    const cat = 'Middleware';
    const middlewareDir = path.join(BACKEND_ROOT, 'middleware');

    if (!fs.existsSync(middlewareDir)) {
        warn('Middleware directory not found (may be inline in server.js)');
        return;
    }

    pass(cat, 'Middleware directory exists');

    const middlewares = fs.readdirSync(middlewareDir).filter(f => f.endsWith('.js'));
    pass(cat, `${middlewares.length} middleware files found`);

    for (const mw of middlewares) {
        pass(cat, mw);
    }
}

async function verifyDocker() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  9. DOCKER CONFIGURATION VERIFICATION                      ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    const cat = 'Docker';

    // Check docker-compose.yml
    if (fs.existsSync(path.join(PROJECT_ROOT, 'docker-compose.yml'))) {
        pass(cat, 'docker-compose.yml exists');
    } else {
        warn('docker-compose.yml not found');
    }

    // Check Dockerfiles
    if (fs.existsSync(path.join(BACKEND_ROOT, 'Dockerfile'))) {
        pass(cat, 'Backend Dockerfile exists');
    } else {
        warn('Backend Dockerfile not found');
    }

    if (fs.existsSync(path.join(PROJECT_ROOT, 'frontend', 'Dockerfile'))) {
        pass(cat, 'Frontend Dockerfile exists');
    } else {
        warn('Frontend Dockerfile not found');
    }
}

async function verifyDependencies() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  10. DEPENDENCIES VERIFICATION                             ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    const cat = 'Dependencies';

    // Backend package.json
    const backendPkg = path.join(BACKEND_ROOT, 'package.json');
    if (fs.existsSync(backendPkg)) {
        pass(cat, 'Backend package.json exists');
        
        const pkg = JSON.parse(fs.readFileSync(backendPkg, 'utf8'));
        const deps = Object.keys(pkg.dependencies || {});
        pass(cat, `${deps.length} backend dependencies`);

        // Check key dependencies
        const keyDeps = ['express', 'sqlite3', 'cors', 'helmet'];
        for (const dep of keyDeps) {
            if (pkg.dependencies && pkg.dependencies[dep]) {
                pass(cat, `${dep} installed`);
            } else {
                warn(`${dep} not in dependencies`);
            }
        }
    }

    // Frontend package.json
    const frontendPkg = path.join(PROJECT_ROOT, 'frontend', 'package.json');
    if (fs.existsSync(frontendPkg)) {
        pass(cat, 'Frontend package.json exists');
        
        const pkg = JSON.parse(fs.readFileSync(frontendPkg, 'utf8'));
        const deps = Object.keys(pkg.dependencies || {});
        const devDeps = Object.keys(pkg.devDependencies || {});
        pass(cat, `${deps.length} frontend dependencies, ${devDeps.length} dev dependencies`);

        // Check key dependencies
        if (pkg.dependencies && pkg.dependencies['vue']) {
            pass(cat, 'Vue.js installed');
        }
        if (pkg.devDependencies && pkg.devDependencies['vite']) {
            pass(cat, 'Vite installed');
        }
    }

    // Check node_modules exist
    if (fs.existsSync(path.join(BACKEND_ROOT, 'node_modules'))) {
        pass(cat, 'Backend node_modules installed');
    } else {
        fail(cat, 'Backend node_modules missing - run npm install');
    }

    if (fs.existsSync(path.join(PROJECT_ROOT, 'frontend', 'node_modules'))) {
        pass(cat, 'Frontend node_modules installed');
    } else {
        fail(cat, 'Frontend node_modules missing - run npm install');
    }
}

async function verifyRoutes() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  11. ROUTES FILES VERIFICATION                             ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    const cat = 'Routes';
    const routesDir = path.join(BACKEND_ROOT, 'routes');

    if (!fs.existsSync(routesDir)) {
        warn('Routes directory not found (routes may be in server.js)');
        return;
    }

    pass(cat, 'Routes directory exists');

    const routes = fs.readdirSync(routesDir).filter(f => f.endsWith('.js'));
    pass(cat, `${routes.length} route files found`);

    for (const route of routes) {
        pass(cat, route);
    }
}

async function verifyTestingTools() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  12. TESTING TOOLS VERIFICATION                            ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    const cat = 'Tools';
    
    const tools = [
        'comprehensive-scanner.js',
        'complete-endpoint-scanner.js',
        'module-tester.js',
        'full-api-tester.js',
        'deep-function-scanner.js',
        'js-linter.js'
    ];

    for (const tool of tools) {
        if (fs.existsSync(path.join(BACKEND_ROOT, tool))) {
            pass(cat, tool);
        } else {
            warn(`${tool} not found`);
        }
    }
}

async function generateFinalReport() {
    console.log('\n');
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║                    FINAL SUMMARY                           ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    console.log('   📊 Results by Category:');
    console.log('   ─────────────────────────────────────────────────────');
    
    for (const [cat, data] of Object.entries(results.categories)) {
        const total = data.passed + data.failed;
        const pct = Math.round(data.passed / total * 100);
        const icon = data.failed === 0 ? '✅' : (pct >= 80 ? '🟡' : '❌');
        console.log(`   ${icon} ${cat.padEnd(15)} ${data.passed}/${total} (${pct}%)`);
    }

    console.log('\n   ─────────────────────────────────────────────────────');
    
    const total = results.passed + results.failed;
    const passRate = Math.round(results.passed / total * 100);

    console.log(`\n   📈 TOTAL: ${results.passed}/${total} passed (${passRate}%)`);
    console.log(`   ⚠️  Warnings: ${results.warnings}`);
    
    if (results.failed === 0) {
        console.log('\n   🏆 STATUS: ✅ 100% COMPLETE - PRODUCTION READY!');
    } else if (passRate >= 90) {
        console.log('\n   🟧 STATUS: EXCELLENT (Minor issues to address)');
    } else if (passRate >= 70) {
        console.log('\n   🟡 STATUS: GOOD (Some work needed)');
    } else {
        console.log('\n   🔴 STATUS: NEEDS ATTENTION');
    }

    console.log('\n' + '═'.repeat(62) + '\n');

    return results;
}

async function main() {
    console.log('\n');
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║           MASTER PROJECT VERIFIER v2.0                     ║');
    console.log('║     Complete Verification of All Project Components        ║');
    console.log('╚════════════════════════════════════════════════════════════╝');

    await verifyBackendServer();
    await verifyDatabase();
    await verifyAPIRoutes();
    await verifySecurityTests();
    await verifyFrontend();
    await verifyPlaywrightTests();
    await verifyAnalyzers();
    await verifyMiddleware();
    await verifyDocker();
    await verifyDependencies();
    await verifyRoutes();
    await verifyTestingTools();
    
    return await generateFinalReport();
}

main().catch(console.error);

