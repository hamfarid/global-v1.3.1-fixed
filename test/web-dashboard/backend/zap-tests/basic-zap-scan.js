/**
 * OWASP ZAP - Basic Web Application Security Scan
 * 
 * OWASP ZAP (Zed Attack Proxy) هي أداة DAST مفتوحة المصدر
 * تُستخدم لاكتشاف الثغرات الأمنية في تطبيقات الويب
 * 
 * الميزات:
 * - فحص تلقائي للثغرات (Spider + Active Scan)
 * - اكتشاف XSS, SQLi, CSRF, وغيرها
 * - تقارير مفصلة بالثغرات
 * - API قوية للتكامل
 */

const { exec } = require('child_process');
const fs = require('fs-extra');
const path = require('path');

class BasicZAPScan {
    constructor() {
        this.name = 'OWASP ZAP - Basic Security Scan';
        this.category = 'zap';
        this.description = 'فحص أمني شامل لتطبيقات الويب باستخدام OWASP ZAP';
    }

    /**
     * التحقق من تثبيت ZAP
     */
    async checkZAPInstalled() {
        return new Promise((resolve) => {
            exec('zap.sh -version', (error) => {
                if (error) {
                    // Try alternative command
                    exec('zaproxy -version', (error2) => {
                        resolve(!error2);
                    });
                } else {
                    resolve(true);
                }
            });
        });
    }

    /**
     * تشغيل ZAP Baseline Scan
     */
    async runZAPBaseline(target, reportDir) {
        return new Promise((resolve, reject) => {
            const reportFile = path.join(reportDir, `zap-baseline-${Date.now()}.html`);
            
            // ZAP Baseline Scan - سريع وآمن
            const command = `zap-baseline.py -t ${target} -r ${reportFile} -J ${reportFile.replace('.html', '.json')}`;
            
            exec(command, { maxBuffer: 10 * 1024 * 1024, timeout: 300000 }, (error, stdout, stderr) => {
                // ZAP returns exit code 2 for warnings, which is acceptable
                if (error && error.code !== 2) {
                    reject(error);
                } else {
                    resolve({ stdout, stderr, reportFile });
                }
            });
        });
    }

    /**
     * تحليل نتائج ZAP
     */
    parseZAPResults(jsonFile) {
        try {
            if (!fs.existsSync(jsonFile)) {
                return [];
            }

            const data = fs.readJsonSync(jsonFile);
            const alerts = data.site?.[0]?.alerts || [];

            return alerts.map(alert => ({
                name: alert.name,
                risk: alert.riskdesc.split(' ')[0], // High, Medium, Low, Informational
                confidence: alert.confidence,
                description: alert.desc,
                solution: alert.solution,
                reference: alert.reference,
                instances: alert.instances?.length || 0,
                urls: alert.instances?.map(i => i.uri) || []
            }));
        } catch (error) {
            console.error('Error parsing ZAP results:', error);
            return [];
        }
    }

    /**
     * حساب ملخص الثغرات
     */
    calculateSummary(vulnerabilities) {
        const summary = {
            total: vulnerabilities.length,
            high: 0,
            medium: 0,
            low: 0,
            informational: 0
        };

        vulnerabilities.forEach(vuln => {
            const risk = vuln.risk.toLowerCase();
            if (risk.includes('high')) summary.high++;
            else if (risk.includes('medium')) summary.medium++;
            else if (risk.includes('low')) summary.low++;
            else summary.informational++;
        });

        return summary;
    }

    /**
     * تشغيل الاختبار
     */
    async run(target = 'http://localhost:3000') {
        const results = {
            testName: this.name,
            category: this.category,
            target,
            timestamp: new Date().toISOString(),
            status: 'running',
            vulnerabilities: [],
            summary: {},
            reportFile: null
        };

        try {
            console.log('\n╔══════════════════════════════════════════════════════════════╗');
            console.log('║                                                              ║');
            console.log('║          🔍 OWASP ZAP SECURITY SCAN - STARTING 🔍           ║');
            console.log('║                                                              ║');
            console.log('╚══════════════════════════════════════════════════════════════╝\n');

            // التحقق من التثبيت
            const zapInstalled = await this.checkZAPInstalled();
            if (!zapInstalled) {
                throw new Error('OWASP ZAP is not installed. Install: sudo apt install zaproxy -y');
            }

            // إنشاء مجلد التقارير
            const reportDir = path.join(__dirname, '../reports/zap');
            await fs.ensureDir(reportDir);

            // تشغيل الفحص
            console.log(`🎯 Target: ${target}`);
            console.log('⏳ Running ZAP Baseline Scan (this may take 5-10 minutes)...\n');

            const scanResults = await this.runZAPBaseline(target, reportDir);
            results.reportFile = scanResults.reportFile;

            // تحليل النتائج
            const jsonFile = scanResults.reportFile.replace('.html', '.json');
            results.vulnerabilities = this.parseZAPResults(jsonFile);
            results.summary = this.calculateSummary(results.vulnerabilities);

            results.status = 'completed';

            // عرض النتائج
            console.log('\n✅ Scan completed!\n');
            console.log('📊 Summary:');
            console.log(`   Total Vulnerabilities: ${results.summary.total}`);
            console.log(`   🔴 High: ${results.summary.high}`);
            console.log(`   🟠 Medium: ${results.summary.medium}`);
            console.log(`   🟡 Low: ${results.summary.low}`);
            console.log(`   ℹ️  Informational: ${results.summary.informational}`);
            console.log(`\n📄 Report: ${results.reportFile}`);

        } catch (error) {
            results.status = 'failed';
            results.error = error.message;
            console.error('\n❌ Error:', error.message);
        }

        return results;
    }
}

module.exports = BasicZAPScan;

// للتشغيل المباشر
if (require.main === module) {
    const test = new BasicZAPScan();
    const target = process.argv[2] || 'http://localhost:3000';
    test.run(target).then(results => {
        console.log('\n' + JSON.stringify(results, null, 2));
    });
}

