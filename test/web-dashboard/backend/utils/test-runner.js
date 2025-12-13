/**
 * Test Runner
 * 
 * Manages running multiple tests with progress tracking, pause/resume/stop functionality
 */

const EventEmitter = require('events');

class TestRun extends EventEmitter {
    constructor(id, tests, targetUrl) {
        super();
        this.id = id;
        this.tests = tests;
        this.targetUrl = targetUrl;
        this.status = 'pending'; // pending, running, paused, stopped, completed
        this.progress = {
            current: 0,
            total: tests.length,
            percentage: 0
        };
        this.results = [];
        this.logs = [];
        this.startTime = null;
        this.endTime = null;
        this.currentTestIndex = 0;
    }

    addLog(message, level = 'info') {
        const log = {
            timestamp: new Date().toISOString(),
            level: level,
            message: message
        };
        this.logs.push(log);
        this.emit('log', log);
    }

    updateProgress() {
        this.progress.current = this.currentTestIndex;
        this.progress.percentage = Math.round((this.currentTestIndex / this.progress.total) * 100);
        this.emit('progress', this.progress);
    }

    addResult(testId, result) {
        this.results.push({
            testId: testId,
            result: result,
            timestamp: new Date().toISOString()
        });
        this.emit('result', { testId, result });
    }

    getStatus() {
        return {
            id: this.id,
            status: this.status,
            progress: this.progress,
            results: this.results,
            logs: this.logs,
            startTime: this.startTime,
            endTime: this.endTime,
            duration: this.endTime ? (new Date(this.endTime) - new Date(this.startTime)) : null
        };
    }
}

class TestRunner {
    constructor() {
        this.testRuns = new Map();
        this.currentRunId = null;
    }

    /**
     * Create a new test run
     * @param {Array} tests - Array of test objects
     * @param {string} targetUrl - Target URL
     * @param {Object} options - Options (excludeDestructive, useVPN, etc.)
     * @returns {string} - Test run ID
     */
    createTestRun(tests, targetUrl, options = {}) {
        const runId = `run_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        // Filter tests
        let filteredTests = tests;
        if (options.excludeDestructive) {
            filteredTests = tests.filter(test => !test.isDestructive);
        }

        const testRun = new TestRun(runId, filteredTests, targetUrl);
        this.testRuns.set(runId, testRun);

        testRun.addLog(`Test run created with ${filteredTests.length} tests`);
        testRun.addLog(`Target URL: ${targetUrl}`);
        if (options.useVPN) {
            testRun.addLog(`VPN enabled`);
        }

        return runId;
    }

    /**
     * Start a test run
     * @param {string} runId - Test run ID
     * @param {Function} executeTest - Function to execute a single test
     * @returns {Promise<void>}
     */
    async startTestRun(runId, executeTest) {
        const testRun = this.testRuns.get(runId);
        if (!testRun) {
            throw new Error(`Test run ${runId} not found`);
        }

        if (testRun.status === 'running') {
            throw new Error(`Test run ${runId} is already running`);
        }

        this.currentRunId = runId;
        testRun.status = 'running';
        testRun.startTime = new Date().toISOString();
        testRun.addLog('Starting test run...', 'info');

        // Run tests sequentially
        for (let i = testRun.currentTestIndex; i < testRun.tests.length; i++) {
            // Check if paused or stopped
            if (testRun.status === 'paused') {
                testRun.addLog('Test run paused', 'warning');
                return;
            }

            if (testRun.status === 'stopped') {
                testRun.addLog('Test run stopped', 'error');
                testRun.endTime = new Date().toISOString();
                return;
            }

            const test = testRun.tests[i];
            testRun.currentTestIndex = i;
            testRun.updateProgress();

            testRun.addLog(`Running test ${i + 1}/${testRun.tests.length}: ${test.name}`, 'info');

            try {
                const result = await executeTest(test, testRun.targetUrl);
                testRun.addResult(test.id, result);

                if (result.status === 'passed') {
                    testRun.addLog(`✅ ${test.name} - Passed`, 'success');
                } else if (result.status === 'failed') {
                    testRun.addLog(`❌ ${test.name} - Failed: ${result.error || result.message}`, 'error');
                } else {
                    testRun.addLog(`⚠️ ${test.name} - ${result.status}`, 'warning');
                }
            } catch (error) {
                testRun.addLog(`❌ ${test.name} - Error: ${error.message}`, 'error');
                testRun.addResult(test.id, {
                    status: 'error',
                    error: error.message
                });
            }

            // Small delay between tests
            await new Promise(resolve => setTimeout(resolve, 500));
        }

        // Mark as completed
        testRun.currentTestIndex = testRun.tests.length;
        testRun.updateProgress();
        testRun.status = 'completed';
        testRun.endTime = new Date().toISOString();
        testRun.addLog('Test run completed!', 'success');

        this.currentRunId = null;
    }

    /**
     * Pause a test run
     * @param {string} runId - Test run ID
     */
    pauseTestRun(runId) {
        const testRun = this.testRuns.get(runId);
        if (!testRun) {
            throw new Error(`Test run ${runId} not found`);
        }

        if (testRun.status !== 'running') {
            throw new Error(`Test run ${runId} is not running`);
        }

        testRun.status = 'paused';
        testRun.addLog('Test run paused by user', 'warning');
    }

    /**
     * Resume a test run
     * @param {string} runId - Test run ID
     * @param {Function} executeTest - Function to execute a single test
     */
    async resumeTestRun(runId, executeTest) {
        const testRun = this.testRuns.get(runId);
        if (!testRun) {
            throw new Error(`Test run ${runId} not found`);
        }

        if (testRun.status !== 'paused') {
            throw new Error(`Test run ${runId} is not paused`);
        }

        testRun.addLog('Resuming test run...', 'info');
        await this.startTestRun(runId, executeTest);
    }

    /**
     * Stop a test run
     * @param {string} runId - Test run ID
     */
    stopTestRun(runId) {
        const testRun = this.testRuns.get(runId);
        if (!testRun) {
            throw new Error(`Test run ${runId} not found`);
        }

        if (testRun.status !== 'running' && testRun.status !== 'paused') {
            throw new Error(`Test run ${runId} is not running or paused`);
        }

        testRun.status = 'stopped';
        testRun.endTime = new Date().toISOString();
        testRun.addLog('Test run stopped by user', 'error');

        if (this.currentRunId === runId) {
            this.currentRunId = null;
        }
    }

    /**
     * Get test run status
     * @param {string} runId - Test run ID
     * @returns {Object} - Test run status
     */
    getTestRunStatus(runId) {
        const testRun = this.testRuns.get(runId);
        if (!testRun) {
            throw new Error(`Test run ${runId} not found`);
        }

        return testRun.getStatus();
    }

    /**
     * Get all test runs
     * @returns {Array} - Array of test run statuses
     */
    getAllTestRuns() {
        return Array.from(this.testRuns.values()).map(run => run.getStatus());
    }

    /**
     * Delete a test run
     * @param {string} runId - Test run ID
     */
    deleteTestRun(runId) {
        this.testRuns.delete(runId);
    }
}

module.exports = new TestRunner();

