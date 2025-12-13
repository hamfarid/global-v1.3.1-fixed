/**
 * SQLMap - SQL Injection Detection and Exploitation
 * 
 * SQLMap هي أداة مفتوحة المصدر لاكتشاف واستغلال ثغرات SQL Injection
 * تدعم جميع قواعد البيانات الشهيرة
 * 
 * الميزات:
 * - اكتشاف تلقائي لثغرات SQLi
 * - دعم جميع أنواع SQLi (Boolean, Time-based, Error-based, etc.)
 * - استخراج البيانات من قواعد البيانات
 * - دعم MySQL, PostgreSQL, MSSQL, Oracle, وغيرها
 */

const { exec } = require('child_process');
const fs = require('fs-extra');
const path = require('path');

class SQLInjectionScan {
    constructor() {
        this.name = 'SQLMap - SQL Injection Scanner';
        this.category = 'sqlmap';
        this.description = 'اكتشاف ثغرات SQL Injection باستخدام SQLMap';
    }

    /**
     * التحقق من تثبيت SQLMap
     */
    async checkSQLMapInstalled() {
        return new Promise((resolve) => {
            exec('sqlmap --version', (error) => {
                resolve(!error);
            });
        });
    }

    /**
     * تشغيل SQLMap Scan
     */
    async runSQLMapScan(target, reportDir) {
        return new Promise((resolve, reject) => {
            const reportFile = path.join(reportDir, `sqlmap-scan-${Date.now()}.txt`);
            
            // SQLMap command: --batch (non-interactive), --level=1 (basic), --risk=1 (safe)
            const command = `sqlmap -u "${target}" --batch --level=1 --risk=1 --output-dir="${reportDir}" 2>&1`;
            
            exec(command, { maxBuffer: 10 * 1024 * 1024, timeout: 300000 }, (error, stdout, stderr) => {
                // SQLMap may return non-zero exit code even on success
                resolve({ stdout, stderr, reportFile });
            });
        });
    }

    /**
     * تحليل نتائج SQLMap
     */
    parseSQLMapResults(stdout) {
        const results = {
            vulnerable: false,
            injectionPoints: [],
            dbms: null,
            techniques: []
        };

        // التحقق من وجود ثغرات
        if (stdout.includes('is vulnerable') || stdout.includes('injectable')) {
            results.vulnerable = true;
        }

        // استخراج نقاط الحقن
        const paramRegex = /Parameter: (.*?) \(.*?\)/g;
        let match;
        while ((match = paramRegex.exec(stdout)) !== null) {
            results.injectionPoints.push(match[1]);
        }

        // استخراج نوع قاعدة البيانات
        const dbmsRegex = /back-end DBMS: (.*)/;
        const dbmsMatch = stdout.match(dbmsRegex);
        if (dbmsMatch) {
            results.dbms = dbmsMatch[1];
        }

        // استخراج التقنيات المستخدمة
        const techniques = ['boolean-based', 'time-based', 'error-based', 'UNION query', 'stacked queries'];
        techniques.forEach(tech => {
            if (stdout.toLowerCase().includes(tech.toLowerCase())) {
                results.techniques.push(tech);
            }
        });

        return results;
    }

    /**
     * تشغيل الاختبار
     */
    async run(target = 'http://localhost:3000/api/users?id=1') {
        const results = {
            testName: this.name,
            category: this.category,
            target,
            timestamp: new Date().toISOString(),
            status: 'running',
            vulnerable: false,
            injectionPoints: [],
            dbms: null,
            techniques: [],
            reportFile: null
        };

        try {
            console.log('\n╔══════════════════════════════════════════════════════════════╗');
            console.log('║                                                              ║');
            console.log('║          💉 SQLMAP INJECTION SCAN - STARTING 💉             ║');
            console.log('║                                                              ║');
            console.log('╚══════════════════════════════════════════════════════════════╝\n');

            // التحقق من التثبيت
            const sqlmapInstalled = await this.checkSQLMapInstalled();
            if (!sqlmapInstalled) {
                throw new Error('SQLMap is not installed. Install: sudo apt install sqlmap -y');
            }

            // التحقق من وجود معامل في URL
            if (!target.includes('?')) {
                console.log('⚠️  Warning: Target URL should contain parameters (e.g., ?id=1)');
                console.log('   Example: http://localhost:3000/api/users?id=1\n');
            }

            // إنشاء مجلد التقارير
            const reportDir = path.join(__dirname, '../reports/sqlmap');
            await fs.ensureDir(reportDir);

            // تشغيل الفحص
            console.log(`🎯 Target: ${target}`);
            console.log('⏳ Running SQLMap Scan (this may take 5-10 minutes)...\n');

            const scanResults = await this.runSQLMapScan(target, reportDir);

            // تحليل النتائج
            const parsed = this.parseSQLMapResults(scanResults.stdout);
            results.vulnerable = parsed.vulnerable;
            results.injectionPoints = parsed.injectionPoints;
            results.dbms = parsed.dbms;
            results.techniques = parsed.techniques;

            results.status = 'completed';

            // عرض النتائج
            console.log('\n✅ Scan completed!\n');
            console.log('📊 Results:');
            console.log(`   Vulnerable: ${results.vulnerable ? '🔴 YES' : '🟢 NO'}`);
            
            if (results.vulnerable) {
                console.log(`   Injection Points: ${results.injectionPoints.join(', ')}`);
                if (results.dbms) {
                    console.log(`   Database: ${results.dbms}`);
                }
                if (results.techniques.length > 0) {
                    console.log(`   Techniques: ${results.techniques.join(', ')}`);
                }
            }

            console.log(`\n📄 Full output saved to: ${reportDir}`);

        } catch (error) {
            results.status = 'failed';
            results.error = error.message;
            console.error('\n❌ Error:', error.message);
        }

        return results;
    }
}

module.exports = SQLInjectionScan;

// للتشغيل المباشر
if (require.main === module) {
    const test = new SQLInjectionScan();
    const target = process.argv[2] || 'http://localhost:3000/api/users?id=1';
    test.run(target).then(results => {
        console.log('\n' + JSON.stringify(results, null, 2));
    });
}

