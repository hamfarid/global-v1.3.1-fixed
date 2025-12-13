#!/usr/bin/env node

/**
 * Information Disclosure Test
 * Comprehensive test for sensitive information leakage
 * 
 * Tests include:
 * 1. Server Version Disclosure
 * 2. Error Message Information Leakage
 * 3. Debug Mode Detection
 * 4. Source Code Exposure
 * 5. Backup File Detection
 * 6. Configuration File Exposure
 * 7. Git/SVN Repository Exposure
 * 8. Directory Listing
 * 9. robots.txt/sitemap.xml Analysis
 * 10. API Documentation Exposure
 * 11. Stack Trace Leakage
 * 12. Internal IP Disclosure
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

class InformationDisclosureTester {
    constructor(targetUrl) {
        this.targetUrl = targetUrl;
        this.results = {
            timestamp: new Date().toISOString(),
            target: targetUrl,
            testType: 'Information Disclosure Test',
            tests: [],
            summary: { total: 0, passed: 0, failed: 0, warnings: 0, critical: 0 },
            grade: '',
            score: 0,
            disclosures: []
        };
    }

    async runAllTests() {
        console.log('\n╔══════════════════════════════════════════════════════════════════════════╗');
        console.log('║         🔍 INFORMATION DISCLOSURE TEST SUITE 🔍                          ║');
        console.log('╚══════════════════════════════════════════════════════════════════════════╝\n');
        console.log(`🎯 Target: ${this.targetUrl}\n`);

        await this.testServerVersionDisclosure();
        await this.testErrorMessageLeakage();
        await this.testDebugModeDetection();
        await this.testSourceCodeExposure();
        await this.testBackupFileDetection();
        await this.testConfigurationExposure();
        await this.testGitRepositoryExposure();
        await this.testDirectoryListing();
        await this.testRobotsSitemapAnalysis();
        await this.testAPIDocumentationExposure();
        await this.testStackTraceLeakage();
        await this.testInternalIPDisclosure();
        await this.testSensitiveEndpoints();
        await this.testMetadataLeakage();

        this.calculateScore();
        this.generateReports();
        
        return this.results;
    }

    async makeRequest(url, options = {}) {
        return new Promise((resolve, reject) => {
            const urlObj = new URL(url);
            const protocol = urlObj.protocol === 'https:' ? https : http;
            
            const requestOptions = {
                method: options.method || 'GET',
                headers: {
                    'User-Agent': 'InformationDisclosureTester/1.0',
                    ...options.headers
                },
                hostname: urlObj.hostname,
                port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
                path: urlObj.pathname + urlObj.search,
                timeout: 30000, // Increased to 30 seconds
                rejectUnauthorized: false
            };

            const req = protocol.request(requestOptions, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => resolve({
                    statusCode: res.statusCode,
                    headers: res.headers,
                    body: data
                }));
            });

            req.on('error', (error) => {
                resolve({ 
                    statusCode: 0,
                    headers: {},
                    body: '',
                    error: error.message,
                    skipped: true
                });
            });
            
            req.on('timeout', () => {
                req.destroy();
                resolve({ 
                    statusCode: 0,
                    headers: {},
                    body: '',
                    error: 'Request timeout',
                    skipped: true
                });
            });

            if (options.body) req.write(options.body);
            req.end();
        });
    }

    // Test 1: Server Version Disclosure
    async testServerVersionDisclosure() {
        console.log('🔍 Test 1: Server Version Disclosure');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const headers = response.headers;
            const disclosures = [];

            // Check Server header
            if (headers['server']) {
                const server = headers['server'];
                // Check for version numbers
                if (/[\d.]+/.test(server)) {
                    disclosures.push(`Server: ${server}`);
                }
            }

            // Check X-Powered-By
            if (headers['x-powered-by']) {
                disclosures.push(`X-Powered-By: ${headers['x-powered-by']}`);
            }

            // Check X-AspNet-Version
            if (headers['x-aspnet-version']) {
                disclosures.push(`X-AspNet-Version: ${headers['x-aspnet-version']}`);
            }

            // Check X-AspNetMvc-Version
            if (headers['x-aspnetmvc-version']) {
                disclosures.push(`X-AspNetMvc-Version: ${headers['x-aspnetmvc-version']}`);
            }

            // Check X-Drupal-Cache
            if (headers['x-drupal-cache']) {
                disclosures.push(`Drupal detected`);
            }

            // Check X-Generator
            if (headers['x-generator']) {
                disclosures.push(`X-Generator: ${headers['x-generator']}`);
            }

            if (disclosures.length > 0) {
                this.addResult('Server Version Disclosure', 'WARNING',
                    `Server info disclosed: ${disclosures.join('; ')}`, 'medium');
                this.results.disclosures.push({
                    type: 'Server Version',
                    severity: 'MEDIUM',
                    details: disclosures
                });
            } else {
                this.addResult('Server Version Disclosure', 'PASS',
                    'No server version information disclosed', 'low');
            }
        } catch (error) {
            this.addResult('Server Version Disclosure', 'ERROR', error.message, 'low');
        }
    }

    // Test 2: Error Message Information Leakage
    async testErrorMessageLeakage() {
        console.log('🔍 Test 2: Error Message Information Leakage');
        
        const errorTriggers = [
            '?id=999999999999',
            '?id=-1',
            "?id='",
            '?id=<script>',
            '/nonexistent-page-12345',
            '/api/nonexistent',
            '/..',
            '/%00'
        ];

        const sensitivePatterns = [
            /stack trace/i,
            /line \d+/i,
            /at \w+\./,
            /Exception in/i,
            /Fatal error/i,
            /Warning:/i,
            /Notice:/i,
            /\/home\/\w+/,
            /\/var\/www/,
            /\/usr\/local/,
            /C:\\.*\\/,
            /\.php:\d+/,
            /\.js:\d+/,
            /MySQL|PostgreSQL|Oracle|MongoDB/i,
            /password|secret|api[_-]?key/i
        ];

        let leakageCount = 0;
        const foundPatterns = [];

        for (const trigger of errorTriggers) {
            try {
                const url = trigger.startsWith('/') 
                    ? new URL(trigger, this.targetUrl).href 
                    : this.targetUrl + trigger;
                    
                const response = await this.makeRequest(url);
                
                for (const pattern of sensitivePatterns) {
                    if (pattern.test(response.body)) {
                        const match = response.body.match(pattern);
                        if (match && !foundPatterns.includes(match[0])) {
                            foundPatterns.push(match[0]);
                            leakageCount++;
                        }
                    }
                }
            } catch (e) {
                // Continue
            }
        }

        if (leakageCount > 0) {
            this.addResult('Error Message Leakage', 'FAIL',
                `Sensitive info in errors: ${foundPatterns.slice(0, 5).join(', ')}`, 'high');
            this.results.disclosures.push({
                type: 'Error Messages',
                severity: 'HIGH',
                details: foundPatterns
            });
        } else {
            this.addResult('Error Message Leakage', 'PASS',
                'Error messages do not disclose sensitive information', 'low');
        }
    }

    // Test 3: Debug Mode Detection
    async testDebugModeDetection() {
        console.log('🔍 Test 3: Debug Mode Detection');
        
        const debugIndicators = [
            'DEBUG = True',
            'debug mode',
            'development mode',
            'DJANGO_DEBUG',
            'APP_DEBUG',
            'DEBUG_MODE',
            'console.log',
            'console.debug',
            'debugger;',
            '__REACT_DEVTOOLS__',
            'Vue.config.devtools',
            'ng.probe',
            'webpack-dev-server'
        ];

        const debugEndpoints = [
            '/__debug__/',
            '/debug/',
            '/debug/default/view',
            '/_debugbar',
            '/telescope',
            '/.well-known/',
            '/elmah.axd',
            '/trace.axd'
        ];

        let debugFound = false;
        const findings = [];

        // Check main page for debug indicators
        try {
            const response = await this.makeRequest(this.targetUrl);
            
            for (const indicator of debugIndicators) {
                if (response.body.includes(indicator)) {
                    findings.push(indicator);
                    debugFound = true;
                }
            }

            // Check response headers
            if (response.headers['x-debug-token']) {
                findings.push('X-Debug-Token header present');
                debugFound = true;
            }
        } catch (e) {
            // Continue
        }

        // Check debug endpoints
        for (const endpoint of debugEndpoints) {
            try {
                const url = new URL(endpoint, this.targetUrl).href;
                const response = await this.makeRequest(url);
                
                if (response.statusCode === 200) {
                    findings.push(`Debug endpoint accessible: ${endpoint}`);
                    debugFound = true;
                }
            } catch (e) {
                // Continue
            }
        }

        if (debugFound) {
            this.addResult('Debug Mode Detection', 'CRITICAL',
                `Debug mode indicators found: ${findings.join('; ')}`, 'critical');
        } else {
            this.addResult('Debug Mode Detection', 'PASS',
                'No debug mode indicators detected', 'low');
        }
    }

    // Test 4: Source Code Exposure
    async testSourceCodeExposure() {
        console.log('🔍 Test 4: Source Code Exposure');
        
        const sourceFiles = [
            '/.env',
            '/.env.local',
            '/.env.production',
            '/config.php',
            '/config.js',
            '/settings.py',
            '/application.yml',
            '/application.properties',
            '/web.config',
            '/wp-config.php',
            '/configuration.php',
            '/.htaccess',
            '/.htpasswd',
            '/composer.json',
            '/package.json',
            '/Gemfile',
            '/requirements.txt'
        ];

        const exposedFiles = [];

        for (const file of sourceFiles) {
            try {
                const url = new URL(file, this.targetUrl).href;
                const response = await this.makeRequest(url);
                
                if (response.statusCode === 200 && response.body.length > 0) {
                    // Verify it's not a generic error page
                    if (!response.body.includes('404') && 
                        !response.body.includes('not found') &&
                        response.body.length < 100000) {
                        exposedFiles.push(file);
                        
                        // Check for sensitive content
                        if (response.body.includes('password') ||
                            response.body.includes('secret') ||
                            response.body.includes('api_key') ||
                            response.body.includes('AWS_')) {
                            this.results.disclosures.push({
                                type: 'Sensitive File',
                                severity: 'CRITICAL',
                                file: file,
                                hasSensitiveData: true
                            });
                        }
                    }
                }
            } catch (e) {
                // Continue
            }
        }

        if (exposedFiles.length > 0) {
            this.addResult('Source Code Exposure', 'CRITICAL',
                `Exposed files: ${exposedFiles.join(', ')}`, 'critical');
        } else {
            this.addResult('Source Code Exposure', 'PASS',
                'No source/config files exposed', 'low');
        }
    }

    // Test 5: Backup File Detection
    async testBackupFileDetection() {
        console.log('🔍 Test 5: Backup File Detection');
        
        const backupExtensions = [
            '.bak', '.backup', '.old', '.orig', '.copy',
            '.tmp', '.temp', '.swp', '.save', '~',
            '.bk', '.001', '.inc', '.zip', '.tar.gz'
        ];

        const commonFiles = ['index', 'config', 'database', 'web', 'app', 'main'];
        const foundBackups = [];

        for (const file of commonFiles) {
            for (const ext of backupExtensions) {
                try {
                    const testPaths = [
                        `/${file}${ext}`,
                        `/${file}.php${ext}`,
                        `/${file}.js${ext}`,
                        `/${file}.html${ext}`
                    ];

                    for (const testPath of testPaths) {
                        const url = new URL(testPath, this.targetUrl).href;
                        const response = await this.makeRequest(url);
                        
                        if (response.statusCode === 200 && 
                            response.body.length > 50 &&
                            !response.body.includes('404')) {
                            foundBackups.push(testPath);
                        }
                    }
                } catch (e) {
                    // Continue
                }
            }
        }

        if (foundBackups.length > 0) {
            this.addResult('Backup File Detection', 'CRITICAL',
                `Backup files found: ${foundBackups.slice(0, 5).join(', ')}`, 'critical');
        } else {
            this.addResult('Backup File Detection', 'PASS',
                'No backup files detected', 'low');
        }
    }

    // Test 6: Configuration File Exposure
    async testConfigurationExposure() {
        console.log('🔍 Test 6: Configuration File Exposure');
        
        const configFiles = [
            '/phpinfo.php',
            '/info.php',
            '/test.php',
            '/adminer.php',
            '/phpmyadmin/',
            '/server-status',
            '/server-info',
            '/.well-known/security.txt',
            '/crossdomain.xml',
            '/clientaccesspolicy.xml'
        ];

        const exposedConfigs = [];

        for (const file of configFiles) {
            try {
                const url = new URL(file, this.targetUrl).href;
                const response = await this.makeRequest(url);
                
                if (response.statusCode === 200) {
                    // Check for phpinfo
                    if (response.body.includes('PHP Version') ||
                        response.body.includes('phpinfo()')) {
                        exposedConfigs.push(`${file} (phpinfo exposed!)`);
                        this.results.disclosures.push({
                            type: 'PHPInfo',
                            severity: 'CRITICAL',
                            file: file
                        });
                    } else if (response.body.includes('phpMyAdmin') ||
                               response.body.includes('Adminer')) {
                        exposedConfigs.push(`${file} (DB admin tool)`);
                    } else if (file.includes('server-status') && 
                               response.body.includes('Apache')) {
                        exposedConfigs.push(file);
                    }
                }
            } catch (e) {
                // Continue
            }
        }

        if (exposedConfigs.length > 0) {
            this.addResult('Configuration Exposure', 'CRITICAL',
                `Exposed configs: ${exposedConfigs.join(', ')}`, 'critical');
        } else {
            this.addResult('Configuration Exposure', 'PASS',
                'No configuration files exposed', 'low');
        }
    }

    // Test 7: Git/SVN Repository Exposure
    async testGitRepositoryExposure() {
        console.log('🔍 Test 7: Git/SVN Repository Exposure');
        
        const vcsFiles = [
            '/.git/config',
            '/.git/HEAD',
            '/.git/index',
            '/.svn/entries',
            '/.svn/wc.db',
            '/.hg/hgrc',
            '/.bzr/README',
            '/CVS/Root'
        ];

        const exposedVCS = [];

        for (const file of vcsFiles) {
            try {
                const url = new URL(file, this.targetUrl).href;
                const response = await this.makeRequest(url);
                
                if (response.statusCode === 200) {
                    if (file.includes('.git/config') && 
                        response.body.includes('[core]')) {
                        exposedVCS.push('.git repository');
                    } else if (file.includes('.git/HEAD') && 
                               response.body.includes('ref:')) {
                        exposedVCS.push('.git repository');
                    } else if (file.includes('.svn') && 
                               response.body.length > 0) {
                        exposedVCS.push('.svn repository');
                    }
                }
            } catch (e) {
                // Continue
            }
        }

        if (exposedVCS.length > 0) {
            this.addResult('VCS Repository Exposure', 'CRITICAL',
                `Version control exposed: ${[...new Set(exposedVCS)].join(', ')}`, 'critical');
            this.results.disclosures.push({
                type: 'VCS Repository',
                severity: 'CRITICAL',
                details: 'Source code can be downloaded'
            });
        } else {
            this.addResult('VCS Repository Exposure', 'PASS',
                'No version control directories exposed', 'low');
        }
    }

    // Test 8: Directory Listing
    async testDirectoryListing() {
        console.log('🔍 Test 8: Directory Listing');
        
        const directories = [
            '/images/',
            '/img/',
            '/css/',
            '/js/',
            '/assets/',
            '/uploads/',
            '/files/',
            '/documents/',
            '/static/',
            '/public/',
            '/backup/',
            '/temp/',
            '/logs/'
        ];

        const listingIndicators = [
            'Index of',
            'Directory listing',
            '<title>Index of',
            'Parent Directory',
            '[To Parent Directory]',
            '<h1>Directory listing'
        ];

        const exposedDirs = [];

        for (const dir of directories) {
            try {
                const url = new URL(dir, this.targetUrl).href;
                const response = await this.makeRequest(url);
                
                if (response.statusCode === 200) {
                    for (const indicator of listingIndicators) {
                        if (response.body.includes(indicator)) {
                            exposedDirs.push(dir);
                            break;
                        }
                    }
                }
            } catch (e) {
                // Continue
            }
        }

        if (exposedDirs.length > 0) {
            this.addResult('Directory Listing', 'FAIL',
                `Directory listing enabled: ${exposedDirs.join(', ')}`, 'high');
        } else {
            this.addResult('Directory Listing', 'PASS',
                'Directory listing disabled', 'low');
        }
    }

    // Test 9: robots.txt/sitemap.xml Analysis
    async testRobotsSitemapAnalysis() {
        console.log('🔍 Test 9: robots.txt & sitemap.xml Analysis');
        
        const sensitivePatterns = [
            /admin/i, /login/i, /dashboard/i, /config/i,
            /backup/i, /private/i, /secret/i, /internal/i,
            /api/i, /debug/i, /test/i, /staging/i
        ];

        const findings = [];

        // Check robots.txt
        try {
            const robotsUrl = new URL('/robots.txt', this.targetUrl).href;
            const response = await this.makeRequest(robotsUrl);
            
            if (response.statusCode === 200) {
                const lines = response.body.split('\n');
                for (const line of lines) {
                    if (line.startsWith('Disallow:')) {
                        const path = line.replace('Disallow:', '').trim();
                        for (const pattern of sensitivePatterns) {
                            if (pattern.test(path)) {
                                findings.push(`robots.txt reveals: ${path}`);
                                break;
                            }
                        }
                    }
                }
            }
        } catch (e) {
            // Continue
        }

        // Check sitemap.xml
        try {
            const sitemapUrl = new URL('/sitemap.xml', this.targetUrl).href;
            const response = await this.makeRequest(sitemapUrl);
            
            if (response.statusCode === 200) {
                for (const pattern of sensitivePatterns) {
                    const matches = response.body.match(new RegExp(`<loc>[^<]*${pattern.source}[^<]*</loc>`, 'gi'));
                    if (matches) {
                        findings.push(`sitemap reveals sensitive paths`);
                        break;
                    }
                }
            }
        } catch (e) {
            // Continue
        }

        if (findings.length > 0) {
            this.addResult('Robots/Sitemap Analysis', 'WARNING',
                findings.slice(0, 3).join('; '), 'medium');
        } else {
            this.addResult('Robots/Sitemap Analysis', 'PASS',
                'No sensitive paths disclosed in robots.txt/sitemap', 'low');
        }
    }

    // Test 10: API Documentation Exposure
    async testAPIDocumentationExposure() {
        console.log('🔍 Test 10: API Documentation Exposure');
        
        const apiDocEndpoints = [
            '/swagger',
            '/swagger-ui',
            '/swagger-ui.html',
            '/api-docs',
            '/docs',
            '/documentation',
            '/redoc',
            '/openapi.json',
            '/swagger.json',
            '/api/swagger',
            '/api/docs',
            '/graphql',
            '/graphiql',
            '/playground'
        ];

        const exposedDocs = [];

        for (const endpoint of apiDocEndpoints) {
            try {
                const url = new URL(endpoint, this.targetUrl).href;
                const response = await this.makeRequest(url);
                
                if (response.statusCode === 200) {
                    if (response.body.includes('swagger') ||
                        response.body.includes('openapi') ||
                        response.body.includes('graphql') ||
                        response.body.includes('API Documentation')) {
                        exposedDocs.push(endpoint);
                    }
                }
            } catch (e) {
                // Continue
            }
        }

        if (exposedDocs.length > 0) {
            this.addResult('API Documentation Exposure', 'WARNING',
                `API docs exposed: ${exposedDocs.join(', ')}`, 'medium',
                'Consider restricting access in production');
        } else {
            this.addResult('API Documentation Exposure', 'PASS',
                'No API documentation publicly exposed', 'low');
        }
    }

    // Test 11: Stack Trace Leakage
    async testStackTraceLeakage() {
        console.log('🔍 Test 11: Stack Trace Leakage');
        
        // Already tested in error message leakage, add specific checks
        const errorTriggers = [
            '?__proto__=test',
            '?constructor=test',
            '/api/undefined',
            '/null'
        ];

        let stackTraceFound = false;

        for (const trigger of errorTriggers) {
            try {
                const url = this.targetUrl + trigger;
                const response = await this.makeRequest(url);
                
                if (response.body.includes('at ') && 
                    response.body.includes('.js:') ||
                    response.body.includes('Traceback') ||
                    response.body.includes('Stack trace:')) {
                    stackTraceFound = true;
                    break;
                }
            } catch (e) {
                // Continue
            }
        }

        if (stackTraceFound) {
            this.addResult('Stack Trace Leakage', 'FAIL',
                'Stack traces exposed in error responses', 'high');
        } else {
            this.addResult('Stack Trace Leakage', 'PASS',
                'Stack traces not exposed', 'low');
        }
    }

    // Test 12: Internal IP Disclosure
    async testInternalIPDisclosure() {
        console.log('🔍 Test 12: Internal IP Disclosure');
        
        const internalIPPatterns = [
            /10\.\d{1,3}\.\d{1,3}\.\d{1,3}/g,
            /172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}/g,
            /192\.168\.\d{1,3}\.\d{1,3}/g,
            /127\.0\.0\.\d{1,3}/g
        ];

        try {
            const response = await this.makeRequest(this.targetUrl);
            const foundIPs = [];

            // Check response body
            for (const pattern of internalIPPatterns) {
                const matches = response.body.match(pattern);
                if (matches) {
                    foundIPs.push(...matches);
                }
            }

            // Check headers
            const headersToCheck = ['x-forwarded-for', 'x-real-ip', 'via', 'x-backend-server'];
            for (const header of headersToCheck) {
                if (response.headers[header]) {
                    for (const pattern of internalIPPatterns) {
                        const matches = response.headers[header].match(pattern);
                        if (matches) {
                            foundIPs.push(...matches);
                        }
                    }
                }
            }

            const uniqueIPs = [...new Set(foundIPs)];

            if (uniqueIPs.length > 0) {
                this.addResult('Internal IP Disclosure', 'WARNING',
                    `Internal IPs disclosed: ${uniqueIPs.slice(0, 5).join(', ')}`, 'medium');
            } else {
                this.addResult('Internal IP Disclosure', 'PASS',
                    'No internal IP addresses disclosed', 'low');
            }
        } catch (error) {
            this.addResult('Internal IP Disclosure', 'ERROR', error.message, 'low');
        }
    }

    // Test 13: Sensitive Endpoints
    async testSensitiveEndpoints() {
        console.log('🔍 Test 13: Sensitive Endpoints Detection');
        
        const sensitiveEndpoints = [
            '/admin', '/administrator', '/wp-admin',
            '/console', '/manager', '/management',
            '/metrics', '/health', '/status',
            '/actuator', '/actuator/env', '/actuator/health',
            '/api/debug', '/api/internal', '/api/admin'
        ];

        const accessibleEndpoints = [];

        for (const endpoint of sensitiveEndpoints) {
            try {
                const url = new URL(endpoint, this.targetUrl).href;
                const response = await this.makeRequest(url);
                
                if (response.statusCode === 200) {
                    accessibleEndpoints.push(endpoint);
                }
            } catch (e) {
                // Continue
            }
        }

        if (accessibleEndpoints.length > 0) {
            this.addResult('Sensitive Endpoints', 'WARNING',
                `Accessible endpoints: ${accessibleEndpoints.join(', ')}`, 'medium');
        } else {
            this.addResult('Sensitive Endpoints', 'PASS',
                'Sensitive endpoints properly protected', 'low');
        }
    }

    // Test 14: Metadata Leakage
    async testMetadataLeakage() {
        console.log('🔍 Test 14: Metadata Leakage');
        
        try {
            const response = await this.makeRequest(this.targetUrl);
            const leaks = [];

            // Check for HTML comments with sensitive info
            const comments = response.body.match(/<!--[\s\S]*?-->/g) || [];
            for (const comment of comments) {
                if (/todo|fixme|bug|hack|password|secret|key|token/i.test(comment)) {
                    leaks.push('Sensitive HTML comments');
                    break;
                }
            }

            // Check for meta generator tags
            const generator = response.body.match(/<meta[^>]*name="generator"[^>]*>/i);
            if (generator) {
                leaks.push('Generator meta tag');
            }

            // Check for version comments
            if (/version|v\d+\.\d+/i.test(response.body)) {
                // Already covered elsewhere
            }

            if (leaks.length > 0) {
                this.addResult('Metadata Leakage', 'WARNING',
                    `Found: ${leaks.join(', ')}`, 'low');
            } else {
                this.addResult('Metadata Leakage', 'PASS',
                    'No significant metadata leakage', 'low');
            }
        } catch (error) {
            this.addResult('Metadata Leakage', 'ERROR', error.message, 'low');
        }
    }

    addResult(testName, status, message, severity, details = '') {
        this.results.tests.push({
            test: testName,
            status,
            message,
            severity,
            details,
            timestamp: new Date().toISOString()
        });
        
        this.results.summary.total++;
        
        switch (status) {
            case 'PASS': this.results.summary.passed++; break;
            case 'FAIL':
            case 'CRITICAL':
                this.results.summary.failed++;
                if (status === 'CRITICAL') this.results.summary.critical++;
                break;
            case 'WARNING': this.results.summary.warnings++; break;
        }

        const icons = {
            'PASS': '✅', 'FAIL': '❌', 'CRITICAL': '🚨',
            'WARNING': '⚠️', 'INFO': 'ℹ️', 'ERROR': '💥'
        };
        
        console.log(`   ${icons[status] || '•'} ${testName}: ${message}`);
        if (details) console.log(`      └─ ${details}`);
        console.log('');
    }

    calculateScore() {
        const { passed, failed, warnings, total, critical } = this.results.summary;
        
        let score = 100;
        score -= critical * 25;
        score -= (failed - critical) * 15;
        score -= warnings * 5;
        
        this.results.score = Math.max(0, Math.min(100, Math.round(score)));

        if (critical > 0) this.results.grade = 'F';
        else if (this.results.score >= 90) this.results.grade = 'A';
        else if (this.results.score >= 80) this.results.grade = 'B';
        else if (this.results.score >= 70) this.results.grade = 'C';
        else if (this.results.score >= 60) this.results.grade = 'D';
        else this.results.grade = 'F';

        console.log('═'.repeat(75));
        console.log('                 INFORMATION DISCLOSURE TEST SUMMARY                      ');
        console.log('═'.repeat(75) + '\n');
        console.log(`   📊 Score: ${this.results.score}/100 | 🏆 Grade: ${this.results.grade}`);
        console.log(`   ✅ Passed: ${passed} | ❌ Failed: ${failed} (${critical} critical) | ⚠️ Warnings: ${warnings}\n`);
    }

    generateReports() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const reportsDir = path.join(__dirname, '../../reports/comprehensive-scan');
        
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }

        const jsonPath = path.join(reportsDir, `information-disclosure-${timestamp}.json`);
        fs.writeFileSync(jsonPath, JSON.stringify(this.results, null, 2));
        console.log(`   📄 Report: ${jsonPath}\n`);
    }
}

if (require.main === module) {
    const targetUrl = process.argv[2];
    if (!targetUrl) {
        console.error('Usage: node information-disclosure-test.js <target-url>');
        process.exit(1);
    }
    new InformationDisclosureTester(targetUrl).runAllTests().catch(console.error);
}

module.exports = InformationDisclosureTester;

