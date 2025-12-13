const express = require('express');
const logger = require('./utils/logger');
const cors = require('cors');
const bodyParser = require('body-parser');
const { exec } = require('child_process');
const fs = require('fs-extra');
const path = require('path');
const glob = require('glob');
const monitoring = require('./monitoring');
const comparison = require('./comparison');

// Error handling
const { errorHandler, notFoundHandler, asyncHandler, AppError, ErrorTypes } = require('./middleware/error-handler');
const errorLogger = require('./utils/error-logger');

// Analyzers
const DnsAnalyzer = require('./analyzers/dns-analyzer');
const IpAnalyzer = require('./analyzers/ip-analyzer');
const SslAnalyzer = require('./analyzers/ssl-analyzer');
const PerformanceAnalyzer = require('./analyzers/performance-analyzer');
const TechAnalyzer = require('./analyzers/tech-analyzer');
const SecurityAnalyzer = require('./analyzers/security-analyzer');

// VPN Handler
const VPNHandler = require('./vpn-handler');
const vpnHandler = new VPNHandler();

// Intelligent Report Generator
const IntelligentReportGenerator = require('./utils/intelligent-report-generator');
const intelligentReportGenerator = new IntelligentReportGenerator();

// Test Runner
const testRunner = require('./test-runner');

// Database initialization
const { initDatabase, getDatabase, getDatabaseType } = require('./database/db-factory');

const app = express();
const PORT = process.env.PORT || 1005;

// Initialize database on startup
(async () => {
  try {
    await initDatabase();
    logger.info('✅ Database initialized');
  } catch (error) {
    logger.error('❌ Failed to initialize database:', error);
    process.exit(1);
  }
})();

// ============================================================================
// SECURITY MIDDLEWARE
// ============================================================================

// Remove X-Powered-By header (information disclosure prevention)
app.disable('x-powered-by');

// Security Headers Middleware
app.use((req, res, next) => {
    // Clickjacking Protection
    res.setHeader('X-Frame-Options', 'DENY');
    
    // Content Security Policy - frame-ancestors
    res.setHeader('Content-Security-Policy', "frame-ancestors 'none'; default-src 'self'");
    
    // XSS Protection (legacy browsers)
    res.setHeader('X-XSS-Protection', '1; mode=block');
    
    // Prevent MIME type sniffing
    res.setHeader('X-Content-Type-Options', 'nosniff');
    
    // Referrer Policy
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    // Permissions Policy (formerly Feature Policy)
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
    
    // HTTPS enforcement (when in production)
    if (process.env.NODE_ENV === 'production') {
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    }
    
    next();
});

// CORS Configuration - Allow all origins in development
const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        // Allow all origins in development
        if (process.env.NODE_ENV !== 'production') {
            return callback(null, true);
        }
        // In production, check against whitelist
        const whitelist = process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : ['http://localhost:1505'];
        if (whitelist.indexOf(origin) !== -1) {
            return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true,
    maxAge: 86400 // 24 hours
};
app.use(cors(corsOptions));

// Middleware
app.use(bodyParser.json({ limit: '10mb' }));  // Limit body size
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
const { requestLogger } = require('./middleware/logger');
app.use(requestLogger);

// Rate limiting
const rateLimiter = require('./middleware/rateLimiter');
app.use('/api', rateLimiter);

// Paths
const TEST_DIR = __dirname; // Current directory (backend/)
const REPORTS_DIR = path.join(__dirname, 'reports/comprehensive-scan');
const SAVED_REPORTS_FILE = path.join(__dirname, 'saved-reports.json');

// ============================================================================
// URL RESOLVER FOR DOCKER
// ============================================================================

/**
 * Resolve Docker URLs
 * Converts localhost URLs to Docker container names when running in Docker
 * @param {string} url - The URL to resolve
 * @returns {string} - The resolved URL
 */
// Normalize URL to ensure it has a protocol
function normalizeUrl(url) {
    if (!url) return url;
    
    url = url.trim();
    
    // If URL doesn't start with http:// or https://, add https://
    if (!url.match(/^https?:\/\//i)) {
        url = 'https://' + url;
        logger.info(`🔗 URL Normalized: Added https:// prefix → ${url}`);
    }
    
    return url;
}

function resolveDockerUrl(url) {
    if (!url) return url;

    // First normalize the URL to ensure it has a protocol
    url = normalizeUrl(url);

    // If running in Docker (development mode) and URL contains localhost:5502
    // Replace with Docker container name
    if (process.env.NODE_ENV === 'development' && url.includes('localhost:5502')) {
        const resolvedUrl = url.replace('localhost:5502', 'testing-target:5502');
        logger.info(`🐳 Docker URL Resolution: ${url} → ${resolvedUrl}`);
        return resolvedUrl;
    }

    // Also handle 127.0.0.1
    if (process.env.NODE_ENV === 'development' && url.includes('127.0.0.1:5502')) {
        const resolvedUrl = url.replace('127.0.0.1:5502', 'testing-target:5502');
        logger.info(`🐳 Docker URL Resolution: ${url} → ${resolvedUrl}`);
        return resolvedUrl;
    }

    return url;
}

// ============================================================================
// API ENDPOINTS
// ============================================================================

// Health check endpoint
app.get('/api/health', async (req, res) => {
    try {
        const db = getDatabase();
        const dbType = getDatabaseType();
        let dbStatus = 'unknown';

        if (db) {
            if (dbType === 'postgres') {
                // Test PostgreSQL connection
                const client = await db.connect();
                await client.query('SELECT 1');
                client.release();
                dbStatus = 'connected';
            } else {
                // SQLite - simple check
                dbStatus = 'connected';
            }
        } else {
            dbStatus = 'disconnected';
        }

        res.json({
            status: 'healthy',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            version: '2.0.0',
            database: {
                type: dbType,
                status: dbStatus
            },
            environment: process.env.NODE_ENV || 'development'
        });
    } catch (error) {
        res.status(503).json({
            status: 'unhealthy',
            timestamp: new Date().toISOString(),
            error: error.message,
            database: {
                status: 'error'
            }
        });
    }
});

// ============================================================================
// VPN ENDPOINTS
// ============================================================================

// Connect to VPN
app.post('/api/vpn/connect', asyncHandler(async (req, res) => {
    const { vpnType, config } = req.body;

    if (!vpnType) {
        throw new AppError('VPN type is required', 400, ErrorTypes.VALIDATION_ERROR);
    }

    const result = await vpnHandler.connect(vpnType, config);

    if (result.success) {
        res.json({
            success: true,
            message: result.message,
            data: {
                vpnType: result.vpnType,
                maskedIP: result.maskedIP,
                location: result.location,
                proxyConfig: result.proxyConfig
            }
        });
    } else {
        res.status(400).json({
            success: false,
            error: result.error,
            message: result.message,
            remediation: result.remediation
        });
    }
}));

// Disconnect from VPN
app.post('/api/vpn/disconnect', asyncHandler(async (req, res) => {
    const result = await vpnHandler.disconnect();

    res.json({
        success: result.success,
        message: result.message
    });
}));

// Get VPN status
app.get('/api/vpn/status', (req, res) => {
    const status = vpnHandler.getStatus();

    res.json({
        success: true,
        data: status
    });
});

// ============================================================================
// TEST RUNNER ENDPOINTS
// ============================================================================

// Run a single test
app.post('/api/run-test/:testId', asyncHandler(async (req, res) => {
    const { testId } = req.params;
    let { targetUrl } = req.body;

    if (!targetUrl) {
        throw new AppError('Target URL is required', 400, ErrorTypes.VALIDATION_ERROR);
    }

    // Resolve Docker URLs
    targetUrl = resolveDockerUrl(targetUrl);

    // Get all tests from config
    const allTests = require('./all-tests-config.js');

    // Find the specific test
    const test = allTests.find(t => t.id === testId);

    if (!test) {
        throw new AppError(`Test not found: ${testId}`, 404, ErrorTypes.NOT_FOUND);
    }

    // Execute the test
    const { executeCliTest } = require('./test-wrappers/generic-test-wrapper');

    try {
        const testPath = path.join(TEST_DIR, test.path);

        // Check if test file exists
        if (!fs.existsSync(testPath)) {
            throw new AppError(`Test file not found: ${test.path}`, 404, ErrorTypes.NOT_FOUND);
        }

        // Execute CLI-based test with timeout
        logger.info(`Executing single test: ${test.name} (${test.id})`);
        const result = await executeCliTest(testPath, targetUrl, 60000);

        res.json({
            success: true,
            message: 'Test completed',
            data: {
                testId: test.id,
                testName: test.name,
                result: result
            }
        });
    } catch (error) {
        logger.error(`Error executing test ${test.id}:`, error.message);
        throw new AppError(`Test execution failed: ${error.message}`, 500, ErrorTypes.INTERNAL_ERROR);
    }
}));

// Run all tests (exclude destructive)
app.post('/api/run-all-tests', asyncHandler(async (req, res) => {
    let { targetUrl, excludeDestructive = true, useVPN = false } = req.body;

    if (!targetUrl) {
        throw new AppError('Target URL is required', 400, ErrorTypes.VALIDATION_ERROR);
    }

    // Resolve Docker URLs
    targetUrl = resolveDockerUrl(targetUrl);

    // Get all tests - Load from config file (44 tests total, 40 non-destructive)
    const allTests = require('./all-tests-config.js');

    // Create test run
    const runId = testRunner.createTestRun(allTests, targetUrl, { excludeDestructive, useVPN });

    // Start test run in background with CLI-based test execution
    const { executeCliTest } = require('./test-wrappers/generic-test-wrapper');

    const executeTest = async (test, url) => {
        try {
            const testPath = path.join(TEST_DIR, test.path);

            // Check if test file exists
            if (!fs.existsSync(testPath)) {
                logger.error(`Test file not found: ${testPath}`);
                return {
                    status: 'error',
                    message: `Test file not found: ${test.path}`,
                    timestamp: new Date().toISOString()
                };
            }

            // Execute CLI-based test with timeout
            logger.info(`Executing test: ${test.name} (${test.id})`);
            const result = await executeCliTest(testPath, url, 60000);

            return result;
        } catch (error) {
            logger.error(`Error executing test ${test.id}:`, error.message);
            return {
                status: 'error',
                message: error.message,
                timestamp: new Date().toISOString()
            };
        }
    };

    // Send response immediately
    res.json({
        success: true,
        message: 'Test run started',
        data: {
            runId: runId,
            status: testRunner.getTestRunStatus(runId)
        }
    });

    // Start in background (don't await) - after sending response
    setImmediate(() => {
        testRunner.startTestRun(runId, executeTest).catch(error => {
            logger.error('Test run error:', error);
        });
    });
}));

// Get test run status
app.get('/api/test-run-status/:runId', asyncHandler(async (req, res) => {
    const { runId } = req.params;

    const status = testRunner.getTestRunStatus(runId);

    res.json({
        success: true,
        data: status
    });
}));

// Pause test run
app.post('/api/test-run-pause/:runId', asyncHandler(async (req, res) => {
    const { runId } = req.params;

    testRunner.pauseTestRun(runId);

    res.json({
        success: true,
        message: 'Test run paused',
        data: testRunner.getTestRunStatus(runId)
    });
}));

// Resume test run
app.post('/api/test-run-resume/:runId', asyncHandler(async (req, res) => {
    const { runId } = req.params;

    const executeTest = async (test, url) => {
        const testPath = path.join(TEST_DIR, test.path);
        const testFunction = require(testPath);
        return await testFunction(url);
    };

    // Resume in background
    testRunner.resumeTestRun(runId, executeTest).catch(error => {
        logger.error('Test run resume error:', error);
    });

    res.json({
        success: true,
        message: 'Test run resumed',
        data: testRunner.getTestRunStatus(runId)
    });
}));

// Stop test run
app.post('/api/test-run-stop/:runId', asyncHandler(async (req, res) => {
    const { runId } = req.params;

    testRunner.stopTestRun(runId);

    res.json({
        success: true,
        message: 'Test run stopped',
        data: testRunner.getTestRunStatus(runId)
    });
}));

// Get all test runs
app.get('/api/test-runs', (req, res) => {
    const runs = testRunner.getAllTestRuns();

    res.json({
        success: true,
        data: runs
    });
});

// Get specific test run status
app.get('/api/test-runs/:runId', asyncHandler(async (req, res) => {
    const { runId } = req.params;

    const status = testRunner.getTestRunStatus(runId);

    if (!status) {
        throw new AppError(`Test run ${runId} not found`, 404, ErrorTypes.NOT_FOUND);
    }

    res.json({
        success: true,
        data: status
    });
}));

// ============================================================================
// INTELLIGENT REPORT ENDPOINTS
// ============================================================================

// Generate intelligent report from test run
app.post('/api/intelligent-report/:runId', asyncHandler(async (req, res) => {
    const { runId } = req.params;

    logger.info('📊 Generating intelligent report for runId:', runId);

    // Get test run
    const testRun = testRunner.getTestRunStatus(runId);

    if (!testRun) {
        logger.error('❌ Test run not found:', runId);
        throw new AppError(`Test run ${runId} not found`, 404, ErrorTypes.NOT_FOUND);
    }

    logger.info('✅ Test run found:', {
        id: testRun.id,
        status: testRun.status,
        resultsCount: testRun.results ? testRun.results.length : 0,
        testsCount: testRun.tests ? testRun.tests.length : 0
    });

    // Check if test run is completed
    if (testRun.status !== 'completed' && testRun.status !== 'stopped') {
        logger.error('❌ Test run not completed:', testRun.status);
        throw new AppError(
            'Test run must be completed or stopped to generate report',
            400,
            ErrorTypes.VALIDATION_ERROR
        );
    }

    try {
        // Generate intelligent report
        logger.info('🔄 Generating report...');
        const report = intelligentReportGenerator.generateReport(testRun);
        logger.info('✅ Report generated successfully:', report.id);

        res.json({
            success: true,
            message: 'Intelligent report generated successfully',
            data: report
        });
    } catch (error) {
        logger.error('❌ Error generating report:', error);
        throw new AppError(
            `Failed to generate report: ${error.message}`,
            500,
            ErrorTypes.INTERNAL_ERROR
        );
    }
}));

// Export intelligent report
app.post('/api/intelligent-report/:runId/export', asyncHandler(async (req, res) => {
    const { runId } = req.params;
    const { format = 'json' } = req.body;

    // Get test run
    const testRun = testRunner.getTestRunStatus(runId);

    if (!testRun) {
        throw new AppError(`Test run ${runId} not found`, 404, ErrorTypes.NOT_FOUND);
    }

    // Generate intelligent report
    const report = intelligentReportGenerator.generateReport(testRun);

    // Export to requested format
    const exportedContent = intelligentReportGenerator.exportReport(report, format);

    // Set appropriate content type
    const contentTypes = {
        json: 'application/json',
        csv: 'text/csv',
        html: 'text/html',
        markdown: 'text/markdown'
    };

    const fileExtensions = {
        json: 'json',
        csv: 'csv',
        html: 'html',
        markdown: 'md'
    };

    res.setHeader('Content-Type', contentTypes[format] || 'text/plain');
    res.setHeader(
        'Content-Disposition',
        `attachment; filename="intelligent-report-${runId}.${fileExtensions[format] || 'txt'}"`
    );

    res.send(exportedContent);
}));

// ============================================================================
// SAVED REPORTS ENDPOINTS
// ============================================================================

// Helper functions for saved reports
function loadSavedReports() {
    try {
        if (fs.existsSync(SAVED_REPORTS_FILE)) {
            const data = fs.readFileSync(SAVED_REPORTS_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        logger.error('Error loading saved reports:', error);
    }
    return [];
}

function saveSavedReports(reports) {
    try {
        fs.writeFileSync(SAVED_REPORTS_FILE, JSON.stringify(reports, null, 2));
        return true;
    } catch (error) {
        logger.error('Error saving reports:', error);
        return false;
    }
}

// Get all saved reports
app.get('/api/reports', asyncHandler(async (req, res) => {
    const reports = loadSavedReports();

    res.json({
        success: true,
        message: 'Reports retrieved successfully',
        reports: reports,
        total: reports.length
    });
}));

// Save a report
app.post('/api/reports', asyncHandler(async (req, res) => {
    const { runId, testResults, metadata } = req.body;

    if (!runId || !testResults) {
        throw new AppError('runId and testResults are required', 400, ErrorTypes.VALIDATION_ERROR);
    }

    // Calculate stats
    const passed = testResults.filter(t => t.status === 'passed').length;
    const failed = testResults.filter(t => t.status === 'failed' || t.status === 'error').length;
    const warnings = testResults.filter(t => t.status === 'warning').length;
    const skipped = testResults.filter(t => t.status === 'skipped').length;
    const total = testResults.length;

    // Calculate score
    const score = total > 0 
        ? Math.round(((passed + warnings * 0.5) / total) * 100)
        : 0;

    // Create report object with metadata
    const report = {
        id: runId,
        name: metadata?.name || `Security Scan - ${new Date().toLocaleDateString('ar-SA')}`,
        targetUrl: metadata?.targetUrl || 'Unknown',
        timestamp: new Date().toISOString(),
        passed,
        failed,
        warnings,
        skipped,
        total,
        score,
        successRate: total > 0 ? Math.round((passed / total) * 100) : 0,
        testResults
    };

    // Load existing reports
    const reports = loadSavedReports();

    // Add new report at the beginning
    reports.unshift(report);

    // Keep only last 50 reports
    if (reports.length > 50) {
        reports.splice(50);
    }

    // Save
    const saved = saveSavedReports(reports);

    if (!saved) {
        throw new AppError('Failed to save report', 500, ErrorTypes.INTERNAL_ERROR);
    }

    res.json({
        success: true,
        message: 'Report saved successfully',
        report
    });
}));

// Delete a report
app.delete('/api/reports/:reportId', asyncHandler(async (req, res) => {
    const { reportId } = req.params;

    const reports = loadSavedReports();
    const index = reports.findIndex(r => r.id === reportId);

    if (index === -1) {
        throw new AppError('Report not found', 404, ErrorTypes.NOT_FOUND);
    }

    reports.splice(index, 1);
    saveSavedReports(reports);

    res.json({
        success: true,
        message: 'Report deleted successfully'
    });
}));

// Clear all reports
app.delete('/api/reports', asyncHandler(async (req, res) => {
    saveSavedReports([]);

    res.json({
        success: true,
        message: 'All reports cleared successfully'
    });
}));

// ============================================================================
// TESTS ENDPOINTS
// ============================================================================

// Get all available tests
app.get('/api/tests', (req, res) => {
    // Load tests from config file (50 tests total, 47 non-destructive)
    const allTestsConfig = require('./all-tests-config.js');

    // Only expose tests that actually exist on disk
    const availableTests = allTestsConfig.filter((test) => {
        try {
            const fullPath = path.join(TEST_DIR, test.path);
            return fs.existsSync(fullPath);
        } catch (e) {
            return false;
        }
    });

    res.json({ success: true, tests: availableTests });
});

// Run a specific test
app.post('/api/tests/run', asyncHandler(async (req, res) => {
    let { testId, targetUrl } = req.body;

    // Resolve Docker URLs
    targetUrl = resolveDockerUrl(targetUrl);

    if (!testId || !targetUrl) {
        throw new AppError('معرف الاختبار وعنوان URL مطلوبان', 400, ErrorTypes.VALIDATION_ERROR);
    }

    // Normalize URL - add https:// if missing
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
        targetUrl = 'https://' + targetUrl;
    }

    // Validate URL
    try {
        new URL(targetUrl);
    } catch (err) {
        throw new AppError('عنوان URL غير صالح', 400, ErrorTypes.VALIDATION_ERROR, { input: targetUrl });
    }

    // Find test
    const tests = {
        // Basic Tests (NEW - Working!)
        'basic-security': 'security-tests/basic-security-test.js',
        'basic-performance': 'performance-tests/basic-performance-test.js',
        // Advanced Security
        'csrf': 'security-tests/advanced/csrf-test.js',
        'xss': 'security-tests/advanced/xss-test.js',
        'cors': 'security-tests/advanced/cors-test.js',
        'session': 'security-tests/advanced/session-test.js',
        'api-rate-limit': 'security-tests/advanced/api-rate-limit-test.js',
        'security-headers': 'security-tests/advanced/security-headers-test.js',
        'authz-rbac': 'security-tests/advanced/authorization-rbac-test.js',
        'jwt-security': 'security-tests/advanced/jwt-security-test.js',
        // Basic Security
        'username-enum': 'security-tests/username-enumeration-test.js',
        'password-brute': 'security-tests/password-brute-force-test.js',
        'db-penetration': 'security-tests/database-penetration-test.js',
        // Advanced Tests
        'ssl-test': 'advanced-tests/ssl-test.js',
        'dns-test': 'advanced-tests/dns-test.js',
        'email-security': 'advanced-tests/email-security-test.js',
        // Performance
        'memory-profiling': 'performance-tests/memory-profiling-test.js',
        'db-performance': 'performance-tests/database-performance-test.js',
        'cdn-performance': 'performance-tests/cdn-performance-test.js',
        // Playwright
        'playwright-home': 'playwright/tests/home.spec.js',
        'playwright-a11y': 'playwright/tests/accessibility.spec.js',
        'playwright-api': 'playwright/tests/api.spec.js',
        'playwright-console': 'playwright/tests/console-errors.spec.js',
        // k6
        'k6-smoke': 'k6/scenarios/smoke-test.js',
        'k6-load': 'k6/scenarios/load-test.js',
        'k6-soak': 'k6/scenarios/soak-test.js',
        'k6-backend-api': 'k6/scenarios/backend-api-test.js',
        'k6-stress': 'k6/scenarios/stress-test.js',
        'k6-spike': 'k6/scenarios/spike-test.js',
        // Destructive
        'k6-destructive': 'k6/scenarios/destructive-test.js',
        'resource-exhaustion': 'destructive-tests/resource-exhaustion.js',
        // Nuclei
        'nuclei-basic': 'nuclei-tests/basic-nuclei-scan.js',
        'nuclei-advanced': 'nuclei-tests/advanced-nuclei-scan.js',
        'nuclei-custom': 'nuclei-tests/custom-templates-scan.js',
        // Kismet
        'kismet-wireless': 'kismet-tests/wireless-network-scan.js',
        // ZAP
        'zap-basic': 'zap-tests/basic-zap-scan.js',
        // Nmap
        'nmap-network': 'nmap-tests/network-port-scan.js',
        // SQLMap
        'sqlmap-injection': 'sqlmap-tests/sql-injection-scan.js'
    };
    
    const testPath = tests[testId];
    if (!testPath) {
        return res.status(404).json({ success: false, error: 'Test not found' });
    }

    const fullPath = path.join(TEST_DIR, testPath);

    // Determine command based on test type
    let command;

    if (testId.startsWith('k6-')) {
        // k6 tests - check if k6 is installed
        command = `which k6 > /dev/null 2>&1 && k6 run -e FRONTEND_URL=${targetUrl} -e BACKEND_URL=${targetUrl} ${fullPath} || echo "⚠️ k6 is not installed. Please install k6 to run load tests."`;
    } else if (testId.startsWith('playwright-')) {
        // Playwright tests - check if playwright is installed
        command = `which npx > /dev/null 2>&1 && npx playwright test ${testPath} --reporter=json || echo "⚠️ Playwright is not installed. Please install Playwright to run E2E tests."`;
        // Set environment variable for target URL
        process.env.TARGET_URL = targetUrl;
    } else {
        // Regular Node.js tests
        command = `node ${fullPath} ${targetUrl}`;
    }

    // Log test start
    monitoring.logActivity('test', 'test_start', {
        testId,
        targetUrl,
        testPath,
        command
    });

    // Execute test as Promise
    const execPromise = () => new Promise((resolve, reject) => {
        exec(command, { cwd: TEST_DIR, maxBuffer: 10 * 1024 * 1024 }, (error, stdout, stderr) => {
            if (error) {
                reject({ error, stdout, stderr });
            } else {
                resolve({ stdout, stderr });
            }
        });
    });

    try {
        const { stdout, stderr } = await execPromise();

        // Log test success
        monitoring.logActivity('test', 'test_completed', {
            testId,
            targetUrl,
            success: true
        });

        res.json({
            success: true,
            message: 'Test completed',
            output: stdout
        });
    } catch ({ error, stdout, stderr }) {
        // Log test failure
        monitoring.logActivity('test', 'test_failed', {
            testId,
            targetUrl,
            error: error?.message || 'Test execution failed'
        });

        // Log error
        await errorLogger.log(error || new Error('Test execution failed'), {
            testId,
            targetUrl,
            testPath,
            output: stdout + stderr
        });

        res.json({
            success: false,
            error: error?.message || 'Test execution failed',
            output: stdout + stderr
        });
    }
}));

// Get all reports
app.get('/api/reports', asyncHandler(async (req, res) => {
    if (!await fs.pathExists(REPORTS_DIR)) {
        return res.json({ success: true, reports: [] });
    }

    const files = await fs.readdir(REPORTS_DIR);
    const jsonFiles = files.filter(f => f.endsWith('.json'));

    const reports = await Promise.all(jsonFiles.map(async (file) => {
        const filePath = path.join(REPORTS_DIR, file);
        const content = await fs.readJson(filePath);
        const stats = await fs.stat(filePath);

        return {
            filename: file,
            timestamp: stats.mtime,
            ...content
        };
    }));

    // Sort by timestamp (newest first)
    reports.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({ success: true, reports });
}));

// Get specific report
app.get('/api/reports/:filename', asyncHandler(async (req, res) => {
    const filePath = path.join(REPORTS_DIR, req.params.filename);

    if (!await fs.pathExists(filePath)) {
        throw new AppError('التقرير غير موجود', 404, ErrorTypes.NOT_FOUND);
    }

    const content = await fs.readJson(filePath);
    res.json({ success: true, report: content });
}));

// Delete report
app.delete('/api/reports/:filename', asyncHandler(async (req, res) => {
    const filePath = path.join(REPORTS_DIR, req.params.filename);

    if (!await fs.pathExists(filePath)) {
        throw new AppError('التقرير غير موجود', 404, ErrorTypes.NOT_FOUND);
    }

    await fs.remove(filePath);
    res.json({ success: true, message: 'تم حذف التقرير بنجاح' });
}));

// Get statistics
app.get('/api/stats', async (req, res) => {
    try {
        if (!await fs.pathExists(REPORTS_DIR)) {
            return res.json({ 
                success: true, 
                stats: { totalTests: 0, totalPassed: 0, totalFailed: 0, totalWarnings: 0 }
            });
        }
        
        const files = await fs.readdir(REPORTS_DIR);
        const jsonFiles = files.filter(f => f.endsWith('.json'));
        
        let totalTests = 0;
        let totalPassed = 0;
        let totalFailed = 0;
        let totalWarnings = 0;
        
        for (const file of jsonFiles) {
            const filePath = path.join(REPORTS_DIR, file);
            const content = await fs.readJson(filePath);
            
            if (content.summary) {
                totalTests += content.summary.total || 0;
                totalPassed += content.summary.passed || 0;
                totalFailed += content.summary.failed || 0;
                totalWarnings += content.summary.warnings || 0;
            }
        }
        
        res.json({ 
            success: true, 
            stats: { totalTests, totalPassed, totalFailed, totalWarnings }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create backup
app.post('/api/backup', (req, res) => {
    const { projectDir } = req.body;
    
    if (!projectDir) {
        return res.status(400).json({ success: false, error: 'Missing projectDir' });
    }
    
    const backupScript = path.join(__dirname, '../scripts/auto-backup.sh');
    const backupDir = path.join(__dirname, '../../backups');
    const command = `bash ${backupScript} ${projectDir} ${backupDir}`;
    
    exec(command, (error, stdout, stderr) => {
        if (error) {
            return res.json({ success: false, error: error.message, output: stderr });
        }
        
        res.json({ success: true, message: 'Backup created', output: stdout });
    });
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ============================================================================
// MONITORING & COMPARISON ENDPOINTS
// ============================================================================

// Get monitoring logs
app.get('/api/monitoring/logs', (req, res) => {
    const { limit, type } = req.query;
    const logs = monitoring.getRecentLogs(parseInt(limit) || 50, type);
    res.json({ success: true, logs });
});

// Get monitoring stats
app.get('/api/monitoring/stats', (req, res) => {
    const stats = monitoring.getStats();
    res.json({ success: true, stats });
});

// Get system metrics
app.get('/api/monitoring/metrics', (req, res) => {
    const metrics = monitoring.getSystemMetrics();
    res.json({ success: true, metrics });
});

// Get test run status for monitoring
app.get('/api/monitoring/test-run/:runId', asyncHandler(async (req, res) => {
    const { runId } = req.params;

    logger.info('📊 Monitoring test run:', runId);

    // Get test run status
    const testRun = testRunner.getTestRunStatus(runId);

    if (!testRun) {
        throw new AppError(`Test run ${runId} not found`, 404, ErrorTypes.NOT_FOUND);
    }

    res.json({
        success: true,
        message: 'Test run status retrieved',
        data: testRun
    });
}));

// Save test result for comparison
app.post('/api/comparison/save', (req, res) => {
    const { testId, targetUrl, result } = req.body;
    const saved = comparison.saveTestResult(testId, targetUrl, result);
    res.json(saved);
});

// Get test history
app.get('/api/comparison/history/:testId', (req, res) => {
    const { testId } = req.params;
    const { limit } = req.query;
    const history = comparison.getTestHistory(testId, parseInt(limit) || 10);
    res.json({ success: true, history });
});

// Get latest comparison
app.get('/api/comparison/latest/:testId', (req, res) => {
    const { testId } = req.params;
    const result = comparison.getLatestComparison(testId);
    res.json(result);
});

// Get trend analysis
app.get('/api/comparison/trend/:testId', (req, res) => {
    const { testId } = req.params;
    const { limit } = req.query;
    const result = comparison.getTrendAnalysis(testId, parseInt(limit) || 10);
    res.json(result);
});

// Get all comparisons
app.get('/api/comparison/all', (req, res) => {
    const comparisons = comparison.getAllComparisons();
    res.json({ success: true, comparisons });
});

// ============================================================================
// PRE-ANALYSIS ENDPOINTS
// ============================================================================

// Run comprehensive pre-analysis
// DNS Analysis Endpoint
app.post('/api/analysis/dns', asyncHandler(async (req, res) => {
    let { targetUrl } = req.body;

    if (!targetUrl) {
        throw new AppError('عنوان URL مطلوب', 400, ErrorTypes.VALIDATION_ERROR);
    }

    // Normalize URL: add https:// if no protocol specified
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
        targetUrl = 'https://' + targetUrl;
    }

    // Validate URL format
    try {
        new URL(targetUrl);
    } catch (err) {
        throw new AppError(
            'عنوان URL غير صالح. يرجى إدخال عنوان صحيح (مثال: https://example.com)',
            400,
            ErrorTypes.VALIDATION_ERROR,
            { input: targetUrl }
        );
    }

    try {
        const dnsResult = await new DnsAnalyzer(targetUrl).analyze();
        res.json({
            success: true,
            results: dnsResult
        });
    } catch (error) {
        await errorLogger.log(error, { analyzer: 'DNS', targetUrl });
        throw new AppError(
            `فشل فحص DNS: ${error.message}`,
            500,
            ErrorTypes.INTERNAL_ERROR
        );
    }
}));

app.post('/api/analysis/comprehensive', asyncHandler(async (req, res) => {
    let { targetUrl } = req.body;

    if (!targetUrl) {
        throw new AppError('عنوان URL مطلوب', 400, ErrorTypes.VALIDATION_ERROR);
    }

    // Normalize URL: add https:// if no protocol specified
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
        targetUrl = 'https://' + targetUrl;
    }

    // Validate URL format
    try {
        new URL(targetUrl);
    } catch (err) {
        throw new AppError(
            'عنوان URL غير صالح. يرجى إدخال عنوان صحيح (مثال: https://example.com)',
            400,
            ErrorTypes.VALIDATION_ERROR,
            { input: targetUrl }
        );
    }

    const results = {
        timestamp: new Date().toISOString(),
        targetUrl: targetUrl,
        dns: null,
        ip: null,
        ssl: null,
        performance: null,
        technology: null,
        security: null,
        overallScore: 0,
        errors: []
    };

    // Run all analyzers in parallel
    const [dns, ip, ssl, performance, technology, security] = await Promise.allSettled([
        new DnsAnalyzer(targetUrl).analyze(),
        new IpAnalyzer(targetUrl).analyze(),
        new SslAnalyzer(targetUrl).analyze(),
        new PerformanceAnalyzer(targetUrl).analyze(),
        new TechAnalyzer(targetUrl).analyze(),
        new SecurityAnalyzer(targetUrl).analyze()
    ]);

    // Collect results
    if (dns.status === 'fulfilled') results.dns = dns.value;
    else {
        results.errors.push({ analyzer: 'DNS', error: dns.reason?.message });
        await errorLogger.log(dns.reason, { analyzer: 'DNS', targetUrl });
    }

    if (ip.status === 'fulfilled') results.ip = ip.value;
    else {
        results.errors.push({ analyzer: 'IP', error: ip.reason?.message });
        await errorLogger.log(ip.reason, { analyzer: 'IP', targetUrl });
    }

    if (ssl.status === 'fulfilled') results.ssl = ssl.value;
    else {
        results.errors.push({ analyzer: 'SSL', error: ssl.reason?.message });
        await errorLogger.log(ssl.reason, { analyzer: 'SSL', targetUrl });
    }

    if (performance.status === 'fulfilled') results.performance = performance.value;
    else {
        results.errors.push({ analyzer: 'Performance', error: performance.reason?.message });
        await errorLogger.log(performance.reason, { analyzer: 'Performance', targetUrl });
    }

    if (technology.status === 'fulfilled') results.technology = technology.value;
    else {
        results.errors.push({ analyzer: 'Technology', error: technology.reason?.message });
        await errorLogger.log(technology.reason, { analyzer: 'Technology', targetUrl });
    }

    if (security.status === 'fulfilled') results.security = security.value;
    else {
        results.errors.push({ analyzer: 'Security', error: security.reason?.message });
        await errorLogger.log(security.reason, { analyzer: 'Security', targetUrl });
    }

    // Calculate overall score
    let scoreCount = 0;
    let scoreSum = 0;

    if (results.ssl && results.ssl.grade) {
        const gradeScores = { 'A+': 100, 'A': 95, 'B': 85, 'C': 75, 'D': 65, 'F': 50 };
        scoreSum += gradeScores[results.ssl.grade] || 50;
        scoreCount++;
    }

    if (results.performance && results.performance.performanceScore) {
        scoreSum += results.performance.performanceScore;
        scoreCount++;
    }

    if (results.security && results.security.securityScore) {
        scoreSum += results.security.securityScore;
        scoreCount++;
    }

    results.overallScore = scoreCount > 0 ? Math.round(scoreSum / scoreCount) : 0;

    // Save report
    const reportDir = path.join(__dirname, '../reports/analysis');
    await fs.ensureDir(reportDir);
    const reportFile = path.join(reportDir, `analysis-${Date.now()}.json`);
    await fs.writeJson(reportFile, results, { spaces: 2 });

    res.json({ success: true, results, reportFile });
}));

// Get analysis reports
app.get('/api/analysis/reports', asyncHandler(async (req, res) => {
    const reportDir = path.join(__dirname, '../reports/analysis');
    await fs.ensureDir(reportDir);

    const files = await fs.readdir(reportDir);
    const reports = [];

    for (const file of files.slice(-10)) { // Last 10 reports
        if (file.endsWith('.json')) {
            const filePath = path.join(reportDir, file);
            const data = await fs.readJson(filePath);
            reports.push({
                filename: file,
                timestamp: data.timestamp,
                targetUrl: data.targetUrl,
                overallScore: data.overallScore
            });
        }
    }

    reports.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.json({ success: true, reports });
}));

// ============================================================================
// START SERVER
// ============================================================================

app.listen(PORT, () => {
    logger.info(`\n╔══════════════════════════════════════════════════════════════╗`);
    logger.info(`║                                                              ║`);
    logger.info(`║      🚀 Testing Dashboard Backend API Running! 🚀           ║`);
    logger.info(`║                                                              ║`);
    logger.info(`╚══════════════════════════════════════════════════════════════╝\n`);
    logger.info(`  🌐 Server: http://localhost:${PORT}`);
    logger.info(`  📊 API: http://localhost:${PORT}/api`);
    logger.info(`  ✅ Health: http://localhost:${PORT}/health`);
    logger.info(`  📈 Monitoring: http://localhost:${PORT}/api/monitoring/stats`);
    logger.info(`  🔍 Comparison: http://localhost:${PORT}/api/comparison/all\n`);

    // Log server start
    monitoring.logActivity('backend', 'server_start', {
        port: PORT,
        environment: process.env.NODE_ENV || 'development'
    });
});

// ============================================================================
// ERROR MANAGEMENT ENDPOINTS
// ============================================================================

// Get error statistics
app.get('/api/errors/stats', asyncHandler(async (req, res) => {
    const stats = await errorLogger.getStats();
    res.json({ success: true, data: stats });
}));

// Get recent errors
app.get('/api/errors/recent', asyncHandler(async (req, res) => {
    const limit = parseInt(req.query.limit) || 20;
    const errors = await errorLogger.getRecentErrors(limit);
    res.json({ success: true, data: errors });
}));

// Clear error logs
app.delete('/api/errors/clear', asyncHandler(async (req, res) => {
    const cleared = await errorLogger.clearLogs();
    if (cleared) {
        res.json({ success: true, message: 'تم مسح سجلات الأخطاء بنجاح' });
    } else {
        throw new AppError('فشل مسح سجلات الأخطاء', 500, ErrorTypes.INTERNAL_ERROR);
    }
}));

// ============================================================================
// VPN ENDPOINTS
// ============================================================================

/**
 * Connect to VPN
 * POST /api/vpn/connect
 */
app.post('/api/vpn/connect', asyncHandler(async (req, res) => {
    const { vpnType, config } = req.body;

    if (!vpnType) {
        throw new AppError('VPN type is required', 400, ErrorTypes.VALIDATION_ERROR);
    }

    const result = await vpnHandler.connect(vpnType, config || {});

    if (!result.success) {
        throw new AppError(result.error, 500, ErrorTypes.EXTERNAL_SERVICE_ERROR);
    }

    res.json({
        success: true,
        message: result.message,
        status: vpnHandler.getStatus()
    });
}));

/**
 * Disconnect from VPN
 * POST /api/vpn/disconnect
 */
app.post('/api/vpn/disconnect', asyncHandler(async (req, res) => {
    const result = await vpnHandler.disconnect();

    if (!result.success) {
        throw new AppError(result.error, 500, ErrorTypes.EXTERNAL_SERVICE_ERROR);
    }

    res.json({
        success: true,
        message: result.message,
        status: vpnHandler.getStatus()
    });
}));

/**
 * Get VPN status
 * GET /api/vpn/status
 */
app.get('/api/vpn/status', asyncHandler(async (req, res) => {
    const status = vpnHandler.getStatus();
    res.json({
        success: true,
        status: status
    });
}));

// ============================================================================
// AUTH ROUTES
// ============================================================================

const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// Session management routes
const sessionRoutes = require('./routes/session-management');
app.use('/api/sessions', sessionRoutes);

// New authentication routes (database-backed)
const authRoutesV2 = require('./routes/auth-v2');
app.use('/api/auth', authRoutesV2);

// User management routes
const userRoutes = require('./routes/users');
app.use('/api/users', userRoutes);

// ============================================================================
// ERROR HANDLING MIDDLEWARE (Must be last!)
// ============================================================================

// 404 handler
app.use(notFoundHandler);

// Error logging middleware (from middleware/logger)
const { errorLogger: errorLoggerMiddleware } = require('./middleware/logger');
app.use(errorLoggerMiddleware);

// Global error handler
app.use(errorHandler);
