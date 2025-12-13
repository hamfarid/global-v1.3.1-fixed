/**
 * Intelligent Report Generator
 * 
 * Analyzes test results and generates comprehensive intelligent reports
 * with categorization, recommendations, and multiple export formats
 */

class IntelligentReportGenerator {
    constructor() {
        this.categories = {
            REAL_VULNERABILITY: 'real_vulnerability',
            PROGRAMMING_ERROR: 'programming_error',
            SECURE: 'secure'
        };

        this.severityLevels = {
            CRITICAL: 'critical',
            HIGH: 'high',
            MEDIUM: 'medium',
            LOW: 'low',
            INFO: 'info'
        };
    }

    /**
     * Generate intelligent report from test run results
     * @param {Object} testRun - Test run object with results
     * @returns {Object} - Intelligent report
     */
    generateReport(testRun) {
        try {
            // Safely get results
            const results = testRun.results || [];
            const tests = testRun.tests || [];

            // If no results, return empty report
            if (results.length === 0) {
                return {
                    id: `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    testRunId: testRun.id || testRun.runId || 'unknown',
                    generatedAt: new Date().toISOString(),
                    targetUrl: testRun.targetUrl || 'unknown',
                    summary: {
                        overallStatus: 'No results',
                        totalTests: 0,
                        vulnerabilitiesFound: 0,
                        programmingErrorsFound: 0,
                        secureTests: 0
                    },
                    statistics: {
                        total: 0,
                        realVulnerabilities: 0,
                        programmingErrors: 0,
                        secure: 0
                    },
                    categorizedResults: {
                        realVulnerabilities: [],
                        programmingErrors: [],
                        secure: []
                    },
                    recommendations: [],
                    metadata: {
                        totalTests: 0,
                        duration: null,
                        status: testRun.status || 'unknown'
                    }
                };
            }

            const categorizedResults = this.categorizeResults(results);
            const statistics = this.calculateStatistics(categorizedResults);
            const recommendations = this.generateRecommendations(categorizedResults);
            const summary = this.generateSummary(statistics, categorizedResults);

            return {
                id: `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                testRunId: testRun.id || testRun.runId || 'unknown',
                generatedAt: new Date().toISOString(),
                targetUrl: testRun.targetUrl || 'unknown',
                summary: summary,
                statistics: statistics,
                categorizedResults: categorizedResults,
                recommendations: recommendations,
                metadata: {
                    totalTests: tests.length || results.length,
                    duration: testRun.endTime ?
                        (new Date(testRun.endTime) - new Date(testRun.startTime)) : null,
                    status: testRun.status || 'unknown'
                }
            };
        } catch (error) {
            console.error('Error generating report:', error);
            throw new Error(`Failed to generate report: ${error.message}`);
        }
    }

    /**
     * Categorize test results
     * @param {Array} results - Array of test results
     * @returns {Object} - Categorized results
     */
    categorizeResults(results) {
        const categorized = {
            realVulnerabilities: [],
            programmingErrors: [],
            secure: []
        };

        // Ensure results is an array
        if (!Array.isArray(results)) {
            console.error('Results is not an array:', results);
            return categorized;
        }

        results.forEach((item) => {
            // Handle different result formats
            let testId, result;

            if (item.testId && item.result) {
                // Format: { testId: 'xxx', result: {...} }
                testId = item.testId;
                result = item.result;
            } else if (item.id && item.status) {
                // Format: { id: 'xxx', status: 'passed', ... }
                testId = item.id;
                result = item;
            } else {
                // Unknown format
                console.warn('Unknown result format:', item);
                return;
            }

            const category = this.determineCategory(result);

            const categorizedResult = {
                testId: testId,
                result: result,
                category: category,
                severity: this.determineSeverity(result),
                impact: this.determineImpact(result),
                exploitability: this.determineExploitability(result)
            };

            if (category === this.categories.REAL_VULNERABILITY) {
                categorized.realVulnerabilities.push(categorizedResult);
            } else if (category === this.categories.PROGRAMMING_ERROR) {
                categorized.programmingErrors.push(categorizedResult);
            } else {
                categorized.secure.push(categorizedResult);
            }
        });

        // Sort by severity
        categorized.realVulnerabilities.sort((a, b) =>
            this.getSeverityWeight(b.severity) - this.getSeverityWeight(a.severity)
        );
        categorized.programmingErrors.sort((a, b) =>
            this.getSeverityWeight(b.severity) - this.getSeverityWeight(a.severity)
        );

        return categorized;
    }

    /**
     * Determine category of a test result
     * @param {Object} result - Test result
     * @returns {string} - Category
     */
    determineCategory(result) {
        // Secure - test passed
        if (result.status === 'passed') {
            return this.categories.SECURE;
        }

        // Programming error - connection issues, timeouts, etc.
        if (result.error) {
            const errorPatterns = [
                /timeout/i,
                /connection/i,
                /network/i,
                /ECONNREFUSED/i,
                /ETIMEDOUT/i,
                /certificate/i,
                /SSL/i,
                /rate limit/i
            ];

            if (errorPatterns.some(pattern => pattern.test(result.error))) {
                return this.categories.PROGRAMMING_ERROR;
            }
        }

        // Real vulnerability - security issue found
        if (result.vulnerability_found || result.status === 'failed') {
            return this.categories.REAL_VULNERABILITY;
        }

        // Default to secure
        return this.categories.SECURE;
    }

    /**
     * Determine severity level
     * @param {Object} result - Test result
     * @returns {string} - Severity level
     */
    determineSeverity(result) {
        if (result.severity) {
            return result.severity.toLowerCase();
        }

        // Default based on vulnerability type
        if (result.vulnerability_found) {
            return this.severityLevels.MEDIUM;
        }

        return this.severityLevels.INFO;
    }

    /**
     * Determine impact level
     * @param {Object} result - Test result
     * @returns {string} - Impact level (high/medium/low)
     */
    determineImpact(result) {
        if (result.impact) {
            return result.impact;
        }

        const severity = this.determineSeverity(result);
        if (severity === this.severityLevels.CRITICAL || severity === this.severityLevels.HIGH) {
            return 'high';
        } else if (severity === this.severityLevels.MEDIUM) {
            return 'medium';
        }
        return 'low';
    }

    /**
     * Determine exploitability level
     * @param {Object} result - Test result  
     * @returns {string} - Exploitability (easy/moderate/difficult)
     */
    determineExploitability(result) {
        // Check if result has exploitability info
        if (result.exploitability) {
            return result.exploitability;
        }

        // Estimate based on vulnerability type
        const easyExploits = ['xss', 'csrf', 'open redirect', 'information disclosure'];
        const name = (result.name || '').toLowerCase();

        if (easyExploits.some(exploit => name.includes(exploit))) {
            return 'easy';
        }

        return 'moderate';
    }

    /**
     * Get severity weight for sorting
     */
    getSeverityWeight(severity) {
        const weights = {
            critical: 5,
            high: 4,
            medium: 3,
            low: 2,
            info: 1
        };
        return weights[severity] || 0;
    }

    /**
     * Calculate statistics
     * @param {Object} categorizedResults - Categorized results
     * @returns {Object} - Statistics
     */
    calculateStatistics(categorizedResults) {
        const total = categorizedResults.realVulnerabilities.length +
                     categorizedResults.programmingErrors.length +
                     categorizedResults.secure.length;

        const severityCounts = {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
            info: 0
        };

        [...categorizedResults.realVulnerabilities, ...categorizedResults.programmingErrors]
            .forEach(item => {
                severityCounts[item.severity] = (severityCounts[item.severity] || 0) + 1;
            });

        return {
            total: total,
            realVulnerabilities: categorizedResults.realVulnerabilities.length,
            programmingErrors: categorizedResults.programmingErrors.length,
            secure: categorizedResults.secure.length,
            severityCounts: severityCounts,
            securityScore: this.calculateSecurityScore(categorizedResults),
            riskLevel: this.calculateRiskLevel(categorizedResults)
        };
    }

    /**
     * Calculate security score (0-100)
     */
    calculateSecurityScore(categorizedResults) {
        const total = categorizedResults.realVulnerabilities.length +
                     categorizedResults.programmingErrors.length +
                     categorizedResults.secure.length;

        if (total === 0) return 100;

        const secureWeight = categorizedResults.secure.length;
        const errorWeight = categorizedResults.programmingErrors.length * 0.5;
        const vulnWeight = categorizedResults.realVulnerabilities.reduce((sum, item) => {
            return sum + (1 - this.getSeverityWeight(item.severity) / 5);
        }, 0);

        const score = ((secureWeight + errorWeight + vulnWeight) / total) * 100;
        return Math.round(score);
    }

    /**
     * Calculate risk level
     */
    calculateRiskLevel(categorizedResults) {
        const criticalCount = categorizedResults.realVulnerabilities
            .filter(v => v.severity === 'critical').length;
        const highCount = categorizedResults.realVulnerabilities
            .filter(v => v.severity === 'high').length;

        if (criticalCount > 0) return 'critical';
        if (highCount > 2) return 'high';
        if (categorizedResults.realVulnerabilities.length > 5) return 'medium';
        if (categorizedResults.realVulnerabilities.length > 0) return 'low';
        return 'minimal';
    }

    /**
     * Generate summary
     */
    generateSummary(statistics, categorizedResults) {
        const summary = {
            overallStatus: statistics.realVulnerabilities === 0 ? 'secure' : 'vulnerable',
            securityScore: statistics.securityScore,
            riskLevel: statistics.riskLevel,
            keyFindings: [],
            criticalIssues: categorizedResults.realVulnerabilities
                .filter(v => v.severity === 'critical')
                .map(v => v.result.name || v.testId),
            highPriorityIssues: categorizedResults.realVulnerabilities
                .filter(v => v.severity === 'high')
                .map(v => v.result.name || v.testId)
        };

        // Generate key findings
        if (statistics.realVulnerabilities > 0) {
            summary.keyFindings.push(
                `تم اكتشاف ${statistics.realVulnerabilities} ثغرة أمنية حقيقية`
            );
        }

        if (statistics.programmingErrors > 0) {
            summary.keyFindings.push(
                `تم اكتشاف ${statistics.programmingErrors} خطأ برمجي يحتاج إلى إصلاح`
            );
        }

        if (statistics.secure > 0) {
            summary.keyFindings.push(
                `${statistics.secure} اختبار نجح بأمان`
            );
        }

        return summary;
    }

    /**
     * Generate recommendations
     */
    generateRecommendations(categorizedResults) {
        const recommendations = [];

        // Critical vulnerabilities
        const critical = categorizedResults.realVulnerabilities
            .filter(v => v.severity === 'critical');

        if (critical.length > 0) {
            recommendations.push({
                priority: 'critical',
                title: 'إصلاح الثغرات الحرجة فوراً',
                description: `تم اكتشاف ${critical.length} ثغرة حرجة تحتاج إلى إصلاح فوري`,
                items: critical.map(v => ({
                    issue: v.result.name || v.testId,
                    remediation: v.result.remediation || 'راجع تفاصيل الثغرة للحصول على خطوات الإصلاح'
                })),
                estimatedTime: `${critical.length * 4} ساعات`,
                impact: 'عالي جداً'
            });
        }

        // High severity vulnerabilities
        const high = categorizedResults.realVulnerabilities
            .filter(v => v.severity === 'high');

        if (high.length > 0) {
            recommendations.push({
                priority: 'high',
                title: 'إصلاح الثغرات عالية الخطورة',
                description: `تم اكتشاف ${high.length} ثغرة عالية الخطورة`,
                items: high.map(v => ({
                    issue: v.result.name || v.testId,
                    remediation: v.result.remediation || 'راجع تفاصيل الثغرة للحصول على خطوات الإصلاح'
                })),
                estimatedTime: `${high.length * 2} ساعات`,
                impact: 'عالي'
            });
        }

        // Programming errors
        if (categorizedResults.programmingErrors.length > 0) {
            recommendations.push({
                priority: 'medium',
                title: 'إصلاح الأخطاء البرمجية',
                description: `تم اكتشاف ${categorizedResults.programmingErrors.length} خطأ برمجي`,
                items: categorizedResults.programmingErrors.map(e => ({
                    issue: e.result.error || e.testId,
                    remediation: 'تحقق من الاتصال، الشهادات، والإعدادات'
                })),
                estimatedTime: `${categorizedResults.programmingErrors.length} ساعة`,
                impact: 'متوسط'
            });
        }

        // General security recommendations
        recommendations.push({
            priority: 'low',
            title: 'توصيات أمنية عامة',
            description: 'أفضل الممارسات الأمنية',
            items: [
                { issue: 'التحديثات الدورية', remediation: 'تأكد من تحديث جميع المكتبات والأطر بانتظام' },
                { issue: 'المراجعة الأمنية', remediation: 'قم بإجراء مراجعة أمنية شهرية' },
                { issue: 'التدريب الأمني', remediation: 'درب فريق التطوير على أفضل الممارسات الأمنية' },
                { issue: 'النسخ الاحتياطي', remediation: 'تأكد من وجود نسخ احتياطية منتظمة' }
            ],
            estimatedTime: 'مستمر',
            impact: 'وقائي'
        });

        return recommendations;
    }

    /**
     * Export report to different formats
     * @param {Object} report - Intelligent report
     * @param {string} format - Export format (json/csv/html/markdown)
     * @returns {string} - Exported content
     */
    exportReport(report, format = 'json') {
        switch (format.toLowerCase()) {
            case 'json':
                return this.exportToJSON(report);
            case 'csv':
                return this.exportToCSV(report);
            case 'html':
                return this.exportToHTML(report);
            case 'markdown':
                return this.exportToMarkdown(report);
            default:
                throw new Error(`Unsupported format: ${format}`);
        }
    }

    exportToJSON(report) {
        return JSON.stringify(report, null, 2);
    }

    exportToCSV(report) {
        let csv = 'Category,Test ID,Severity,Impact,Exploitability,Status\n';

        const addRows = (items, category) => {
            items.forEach(item => {
                csv += `"${category}","${item.testId}","${item.severity}","${item.impact}","${item.exploitability}","${item.result.status}"\n`;
            });
        };

        addRows(report.categorizedResults.realVulnerabilities, 'Real Vulnerability');
        addRows(report.categorizedResults.programmingErrors, 'Programming Error');
        addRows(report.categorizedResults.secure, 'Secure');

        return csv;
    }

    exportToHTML(report) {
        return `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>تقرير أمني ذكي - ${report.targetUrl}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; }
        h1 { color: #333; border-bottom: 3px solid #667eea; padding-bottom: 10px; }
        .summary { background: #f0f4ff; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .score { font-size: 48px; font-weight: bold; color: #667eea; }
        .risk-critical { color: #f44336; }
        .risk-high { color: #ff9800; }
        .risk-medium { color: #ffc107; }
        .risk-low { color: #4caf50; }
        .section { margin: 30px 0; }
        .vulnerability { background: #fff3f3; padding: 15px; margin: 10px 0; border-left: 4px solid #f44336; border-radius: 4px; }
        .error { background: #fff8e1; padding: 15px; margin: 10px 0; border-left: 4px solid #ffc107; border-radius: 4px; }
        .secure { background: #f1f8f4; padding: 15px; margin: 10px 0; border-left: 4px solid #4caf50; border-radius: 4px; }
        .recommendation { background: #e3f2fd; padding: 15px; margin: 10px 0; border-radius: 4px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>📊 تقرير أمني ذكي شامل</h1>

        <div class="summary">
            <h2>الملخص</h2>
            <p><strong>الهدف:</strong> ${report.targetUrl}</p>
            <p><strong>التاريخ:</strong> ${new Date(report.generatedAt).toLocaleString('ar-EG')}</p>
            <p><strong>النتيجة الأمنية:</strong> <span class="score">${report.statistics.securityScore}/100</span></p>
            <p><strong>مستوى المخاطر:</strong> <span class="risk-${report.statistics.riskLevel}">${report.statistics.riskLevel}</span></p>
        </div>

        <div class="section">
            <h2>📈 الإحصائيات</h2>
            <ul>
                <li>إجمالي الاختبارات: ${report.statistics.total}</li>
                <li>ثغرات حقيقية: ${report.statistics.realVulnerabilities}</li>
                <li>أخطاء برمجية: ${report.statistics.programmingErrors}</li>
                <li>آمن: ${report.statistics.secure}</li>
            </ul>
        </div>

        <div class="section">
            <h2>🔴 الثغرات الحقيقية (${report.categorizedResults.realVulnerabilities.length})</h2>
            ${report.categorizedResults.realVulnerabilities.map(v => `
                <div class="vulnerability">
                    <h3>${v.result.name || v.testId}</h3>
                    <p><strong>الخطورة:</strong> ${v.severity}</p>
                    <p><strong>التأثير:</strong> ${v.impact}</p>
                    <p>${v.result.description || 'لا يوجد وصف'}</p>
                </div>
            `).join('')}
        </div>

        <div class="section">
            <h2>⚠️ الأخطاء البرمجية (${report.categorizedResults.programmingErrors.length})</h2>
            ${report.categorizedResults.programmingErrors.map(e => `
                <div class="error">
                    <h3>${e.testId}</h3>
                    <p>${e.result.error || 'خطأ غير محدد'}</p>
                </div>
            `).join('')}
        </div>

        <div class="section">
            <h2>💡 التوصيات</h2>
            ${report.recommendations.map(r => `
                <div class="recommendation">
                    <h3>${r.title}</h3>
                    <p>${r.description}</p>
                    <p><strong>الأولوية:</strong> ${r.priority}</p>
                    <p><strong>الوقت المقدر:</strong> ${r.estimatedTime}</p>
                </div>
            `).join('')}
        </div>
    </div>
</body>
</html>
        `;
    }

    exportToMarkdown(report) {
        return `# 📊 تقرير أمني ذكي شامل

**الهدف:** ${report.targetUrl}
**التاريخ:** ${new Date(report.generatedAt).toLocaleString('ar-EG')}
**النتيجة الأمنية:** ${report.statistics.securityScore}/100
**مستوى المخاطر:** ${report.statistics.riskLevel}

---

## 📈 الإحصائيات

- **إجمالي الاختبارات:** ${report.statistics.total}
- **ثغرات حقيقية:** ${report.statistics.realVulnerabilities}
- **أخطاء برمجية:** ${report.statistics.programmingErrors}
- **آمن:** ${report.statistics.secure}

---

## 🔴 الثغرات الحقيقية (${report.categorizedResults.realVulnerabilities.length})

${report.categorizedResults.realVulnerabilities.map(v => `
### ${v.result.name || v.testId}

- **الخطورة:** ${v.severity}
- **التأثير:** ${v.impact}
- **الوصف:** ${v.result.description || 'لا يوجد وصف'}
`).join('\n')}

---

## ⚠️ الأخطاء البرمجية (${report.categorizedResults.programmingErrors.length})

${report.categorizedResults.programmingErrors.map(e => `
### ${e.testId}

- **الخطأ:** ${e.result.error || 'خطأ غير محدد'}
`).join('\n')}

---

## 💡 التوصيات

${report.recommendations.map(r => `
### ${r.title}

- **الوصف:** ${r.description}
- **الأولوية:** ${r.priority}
- **الوقت المقدر:** ${r.estimatedTime}
- **التأثير:** ${r.impact}
`).join('\n')}

---

**تم إنشاء التقرير بواسطة Ultimate Security Testing Dashboard**
        `;
    }
}

module.exports = IntelligentReportGenerator;

