/**
 * Intelligent Report Generator
 * Analyzes test results and generates comprehensive security reports
 */

/**
 * Generate intelligent report from test results
 * @param {Array} testResults - Array of test results
 * @returns {Object} - Intelligent report
 */
function generateIntelligentReport(testResults) {
    const report = {
        summary: {
            total: testResults.length,
            vulnerabilities: 0,
            errors: 0,
            secure: 0,
            securityScore: 0,
            riskLevel: 'Unknown'
        },
        vulnerabilities: [],
        errors: [],
        secure: [],
        recommendations: []
    };

    // Categorize results
    testResults.forEach(result => {
        const category = categorizeResult(result);
        
        if (category === 'vulnerability') {
            report.summary.vulnerabilities++;
            report.vulnerabilities.push(result);
        } else if (category === 'error') {
            report.summary.errors++;
            report.errors.push(result);
        } else {
            report.summary.secure++;
            report.secure.push(result);
        }
    });

    // Calculate security score (0-100)
    report.summary.securityScore = calculateSecurityScore(report.summary);

    // Determine risk level
    report.summary.riskLevel = determineRiskLevel(report.summary);

    // Generate recommendations
    report.recommendations = generateRecommendations(report);

    return report;
}

/**
 * Categorize test result
 * @param {Object} result - Test result
 * @returns {string} - Category (vulnerability, error, secure)
 */
function categorizeResult(result) {
    // If test failed or found vulnerability
    if (result.status === 'failed' || result.vulnerability_found) {
        return 'vulnerability';
    }
    
    // If test had error
    if (result.status === 'error') {
        return 'error';
    }
    
    // If test passed
    return 'secure';
}

/**
 * Calculate security score (0-100)
 * @param {Object} summary - Test summary
 * @returns {number} - Security score
 */
function calculateSecurityScore(summary) {
    const total = summary.total;
    if (total === 0) return 0;

    const secureWeight = 1.0;
    const errorWeight = 0.5;
    const vulnerabilityWeight = 0.0;

    const score = (
        (summary.secure * secureWeight) +
        (summary.errors * errorWeight) +
        (summary.vulnerabilities * vulnerabilityWeight)
    ) / total * 100;

    return Math.round(score);
}

/**
 * Determine risk level
 * @param {Object} summary - Test summary
 * @returns {string} - Risk level
 */
function determineRiskLevel(summary) {
    const score = summary.securityScore;

    if (score >= 90) return 'Low';
    if (score >= 70) return 'Medium';
    if (score >= 50) return 'High';
    return 'Critical';
}

/**
 * Generate recommendations
 * @param {Object} report - Report object
 * @returns {Array} - Recommendations
 */
function generateRecommendations(report) {
    const recommendations = [];

    // Add recommendations based on vulnerabilities
    report.vulnerabilities.forEach(vuln => {
        if (vuln.remediation) {
            recommendations.push({
                priority: vuln.severity || 'High',
                title: `Fix: ${vuln.name}`,
                description: vuln.remediation.description || 'No description',
                steps: vuln.remediation.steps || []
            });
        }
    });

    // Sort by priority
    const priorityOrder = { 'Critical': 0, 'High': 1, 'Medium': 2, 'Low': 3 };
    recommendations.sort((a, b) => {
        return (priorityOrder[a.priority] || 999) - (priorityOrder[b.priority] || 999);
    });

    return recommendations;
}

/**
 * Export report to different formats
 * @param {Object} report - Report object
 * @param {string} format - Export format (json, csv, html, markdown, pdf)
 * @returns {string} - Exported report
 */
function exportReport(report, format) {
    switch (format) {
        case 'json':
            return JSON.stringify(report, null, 2);
        case 'csv':
            return exportToCSV(report);
        case 'html':
            return exportToHTML(report);
        case 'markdown':
            return exportToMarkdown(report);
        default:
            return JSON.stringify(report, null, 2);
    }
}

function exportToCSV(report) {
    // Implementation for CSV export
    return 'CSV export not implemented yet';
}

function exportToHTML(report) {
    // Implementation for HTML export
    return '<html>HTML export not implemented yet</html>';
}

function exportToMarkdown(report) {
    // Implementation for Markdown export
    return '# Markdown export not implemented yet';
}

module.exports = {
    generateIntelligentReport,
    exportReport
};

