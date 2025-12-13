/**
 * Test Runner
 * Manages running multiple tests in sequence with pause/resume/stop capabilities
 */

class TestRunner {
    constructor() {
        this.testRuns = new Map();
    }

    /**
     * Create a new test run
     * @param {Array} tests - Array of test objects
     * @param {string} targetUrl - Target URL
     * @param {Object} options - Options (excludeDestructive, useVPN)
     * @returns {string} - Run ID
     */
    createTestRun(tests, targetUrl, options = {}) {
        const runId = `run_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        // Filter out destructive tests if requested
        let testsToRun = tests;
        if (options.excludeDestructive) {
            testsToRun = tests.filter(test => !test.isDestructive);
        }

        this.testRuns.set(runId, {
            id: runId,
            tests: testsToRun,
            targetUrl: targetUrl,
            options: options,
            status: 'created',
            currentIndex: 0,
            results: [],
            logs: [],
            startTime: null,
            endTime: null,
            paused: false
        });

        return runId;
    }

    /**
     * Start a test run
     * @param {string} runId - Run ID
     * @param {Function} executeTest - Function to execute a single test
     */
    async startTestRun(runId, executeTest) {
        const run = this.testRuns.get(runId);
        if (!run) {
            throw new Error(`Test run ${runId} not found`);
        }

        run.status = 'running';
        run.startTime = new Date().toISOString();
        this.addLog(runId, `Started test run with ${run.tests.length} tests`);

        for (let i = run.currentIndex; i < run.tests.length; i++) {
            // Check if paused or stopped
            if (run.paused) {
                run.status = 'paused';
                this.addLog(runId, 'Test run paused');
                return;
            }

            if (run.status === 'stopped') {
                this.addLog(runId, 'Test run stopped');
                return;
            }

            const test = run.tests[i];
            run.currentIndex = i;

            this.addLog(runId, `Running test ${i + 1}/${run.tests.length}: ${test.name}`);

            try {
                const result = await executeTest(test, run.targetUrl);
                run.results.push({
                    testId: test.id,
                    testName: test.name,
                    result: result,
                    timestamp: new Date().toISOString()
                });
                this.addLog(runId, `✅ Completed: ${test.name}`);
            } catch (error) {
                run.results.push({
                    testId: test.id,
                    testName: test.name,
                    result: {
                        status: 'error',
                        error: error.message
                    },
                    timestamp: new Date().toISOString()
                });
                this.addLog(runId, `❌ Error in ${test.name}: ${error.message}`);
            }
        }

        run.status = 'completed';
        run.endTime = new Date().toISOString();
        run.currentIndex = run.tests.length;
        this.addLog(runId, `Test run completed. ${run.results.length} tests executed.`);
    }

    /**
     * Pause a test run
     * @param {string} runId - Run ID
     */
    pauseTestRun(runId) {
        const run = this.testRuns.get(runId);
        if (!run) {
            throw new Error(`Test run ${runId} not found`);
        }

        run.paused = true;
        this.addLog(runId, 'Pause requested');
    }

    /**
     * Resume a test run
     * @param {string} runId - Run ID
     * @param {Function} executeTest - Function to execute a single test
     */
    async resumeTestRun(runId, executeTest) {
        const run = this.testRuns.get(runId);
        if (!run) {
            throw new Error(`Test run ${runId} not found`);
        }

        run.paused = false;
        run.status = 'running';
        this.addLog(runId, 'Resuming test run');

        // Continue from current index
        await this.startTestRun(runId, executeTest);
    }

    /**
     * Stop a test run
     * @param {string} runId - Run ID
     */
    stopTestRun(runId) {
        const run = this.testRuns.get(runId);
        if (!run) {
            throw new Error(`Test run ${runId} not found`);
        }

        run.status = 'stopped';
        run.endTime = new Date().toISOString();
        this.addLog(runId, 'Test run stopped');
    }

    /**
     * Get test run status
     * @param {string} runId - Run ID
     * @returns {Object} - Status object
     */
    getTestRunStatus(runId) {
        const run = this.testRuns.get(runId);
        if (!run) {
            return null;
        }

        return {
            id: run.id,
            status: run.status,
            progress: {
                current: run.currentIndex,
                total: run.tests.length,
                percentage: Math.round((run.currentIndex / run.tests.length) * 100)
            },
            results: run.results,
            logs: run.logs.slice(-50), // Last 50 logs
            startTime: run.startTime,
            endTime: run.endTime
        };
    }

    /**
     * Add log entry
     * @param {string} runId - Run ID
     * @param {string} message - Log message
     */
    addLog(runId, message) {
        const run = this.testRuns.get(runId);
        if (run) {
            run.logs.push({
                timestamp: new Date().toISOString(),
                message: message
            });
        }
    }

    /**
     * Get all test runs
     * @returns {Array} - Array of all test runs
     */
    getAllTestRuns() {
        const runs = [];
        for (const [runId, run] of this.testRuns.entries()) {
            runs.push({
                id: run.id,
                status: run.status,
                testsCount: run.tests.length,
                resultsCount: run.results.length,
                startTime: run.startTime,
                endTime: run.endTime,
                progress: {
                    current: run.currentIndex,
                    total: run.tests.length,
                    percentage: Math.round((run.currentIndex / run.tests.length) * 100)
                }
            });
        }
        return runs;
    }

    /**
     * Delete a test run
     * @param {string} runId - Run ID
     */
    deleteTestRun(runId) {
        return this.testRuns.delete(runId);
    }

    /**
     * Clear all test runs
     */
    clearAllTestRuns() {
        this.testRuns.clear();
    }
}

module.exports = new TestRunner();

