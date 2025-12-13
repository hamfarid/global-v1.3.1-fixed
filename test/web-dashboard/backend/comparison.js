const fs = require('fs');
const path = require('path');

class ComparisonSystem {
    constructor() {
        this.comparisonsDir = path.join(__dirname, 'comparisons');
        this.ensureDir();
    }

    ensureDir() {
        if (!fs.existsSync(this.comparisonsDir)) {
            fs.mkdirSync(this.comparisonsDir, { recursive: true });
        }
    }

    // Save test result for comparison
    saveTestResult(testId, targetUrl, result) {
        const timestamp = new Date().toISOString();
        const filename = `${testId}_${Date.now()}.json`;
        const filepath = path.join(this.comparisonsDir, filename);

        const data = {
            testId,
            targetUrl,
            timestamp,
            result,
            score: result.score || 0,
            passed: result.summary?.passed || 0,
            failed: result.summary?.failed || 0,
            warnings: result.summary?.warnings || 0
        };

        fs.writeFileSync(filepath, JSON.stringify(data, null, 2));

        return {
            success: true,
            filename,
            data
        };
    }

    // Get all results for a specific test
    getTestHistory(testId, limit = 10) {
        const files = fs.readdirSync(this.comparisonsDir)
            .filter(f => f.startsWith(testId + '_'))
            .sort()
            .reverse()
            .slice(0, limit);

        return files.map(file => {
            const content = fs.readFileSync(path.join(this.comparisonsDir, file), 'utf8');
            return JSON.parse(content);
        });
    }

    // Compare two test results
    compareResults(result1, result2) {
        const comparison = {
            timestamp: new Date().toISOString(),
            before: {
                timestamp: result1.timestamp,
                score: result1.score,
                passed: result1.passed,
                failed: result1.failed,
                warnings: result1.warnings
            },
            after: {
                timestamp: result2.timestamp,
                score: result2.score,
                passed: result2.passed,
                failed: result2.failed,
                warnings: result2.warnings
            },
            changes: {
                score: result2.score - result1.score,
                passed: result2.passed - result1.passed,
                failed: result2.failed - result1.failed,
                warnings: result2.warnings - result1.warnings
            },
            improvement: result2.score > result1.score,
            percentageChange: ((result2.score - result1.score) / result1.score * 100).toFixed(2)
        };

        return comparison;
    }

    // Get comparison between latest two runs
    getLatestComparison(testId) {
        const history = this.getTestHistory(testId, 2);
        
        if (history.length < 2) {
            return {
                success: false,
                message: 'Not enough test runs to compare'
            };
        }

        return {
            success: true,
            comparison: this.compareResults(history[1], history[0])
        };
    }

    // Get trend analysis
    getTrendAnalysis(testId, limit = 10) {
        const history = this.getTestHistory(testId, limit);
        
        if (history.length === 0) {
            return {
                success: false,
                message: 'No test history found'
            };
        }

        const scores = history.map(h => h.score).reverse();
        const timestamps = history.map(h => h.timestamp).reverse();

        return {
            success: true,
            testId,
            totalRuns: history.length,
            scores,
            timestamps,
            averageScore: (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2),
            highestScore: Math.max(...scores),
            lowestScore: Math.min(...scores),
            trend: this.calculateTrend(scores)
        };
    }

    calculateTrend(scores) {
        if (scores.length < 2) return 'stable';
        
        const recent = scores.slice(-3);
        const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
        const previous = scores.slice(-6, -3);
        const prevAvg = previous.length > 0 
            ? previous.reduce((a, b) => a + b, 0) / previous.length 
            : avg;

        if (avg > prevAvg + 5) return 'improving';
        if (avg < prevAvg - 5) return 'declining';
        return 'stable';
    }

    // Get all comparisons summary
    getAllComparisons() {
        const files = fs.readdirSync(this.comparisonsDir);
        const testIds = [...new Set(files.map(f => f.split('_')[0]))];

        return testIds.map(testId => {
            const latest = this.getLatestComparison(testId);
            const trend = this.getTrendAnalysis(testId, 5);

            return {
                testId,
                latestComparison: latest.success ? latest.comparison : null,
                trend: trend.success ? trend : null
            };
        });
    }
}

module.exports = new ComparisonSystem();

