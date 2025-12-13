/**
 * Nmap - Network and Port Scanner
 * 
 * Nmap هي أقوى أداة لفحص الشبكات والمنافذ
 * تُستخدم لاكتشاف الأجهزة والخدمات والثغرات
 * 
 * الميزات:
 * - فحص المنافذ المفتوحة
 * - اكتشاف الخدمات والإصدارات
 * - اكتشاف نظام التشغيل
 * - فحص الثغرات (NSE Scripts)
 */

const { exec } = require('child_process');
const fs = require('fs-extra');
const path = require('path');
const { URL } = require('url');

class NetworkPortScan {
    constructor() {
        this.name = 'Nmap - Network & Port Scanner';
        this.category = 'network';
        this.description = 'فحص شامل للشبكة والمنافذ باستخدام Nmap';
    }

    /**
     * التحقق من تثبيت Nmap
     */
    async checkNmapInstalled() {
        return new Promise((resolve) => {
            exec('nmap --version', (error) => {
                resolve(!error);
            });
        });
    }

    /**
     * استخراج الهوست من URL
     */
    extractHost(target) {
        try {
            const url = new URL(target);
            return url.hostname;
        } catch {
            return target;
        }
    }

    /**
     * تشغيل Nmap Scan
     */
    async runNmapScan(host, reportDir) {
        return new Promise((resolve, reject) => {
            const reportFile = path.join(reportDir, `nmap-scan-${Date.now()}.xml`);
            
            // Nmap command: -sV (version detection), -sC (default scripts), -O (OS detection)
            const command = `nmap -sV -sC -O -oX ${reportFile} ${host}`;
            
            exec(command, { maxBuffer: 10 * 1024 * 1024, timeout: 300000 }, (error, stdout, stderr) => {
                if (error) {
                    reject(error);
                } else {
                    resolve({ stdout, stderr, reportFile });
                }
            });
        });
    }

    /**
     * تحليل نتائج Nmap (من stdout)
     */
    parseNmapResults(stdout) {
        const results = {
            openPorts: [],
            services: [],
            osDetection: null,
            vulnerabilities: []
        };

        // استخراج المنافذ المفتوحة
        const portRegex = /(\d+)\/tcp\s+open\s+(\S+)\s+(.*)/g;
        let match;
        while ((match = portRegex.exec(stdout)) !== null) {
            results.openPorts.push({
                port: match[1],
                protocol: 'tcp',
                service: match[2],
                version: match[3].trim()
            });
        }

        // استخراج نظام التشغيل
        const osRegex = /OS details: (.*)/;
        const osMatch = stdout.match(osRegex);
        if (osMatch) {
            results.osDetection = osMatch[1];
        }

        return results;
    }

    /**
     * تشغيل الاختبار
     */
    async run(target = 'localhost') {
        const results = {
            testName: this.name,
            category: this.category,
            target,
            timestamp: new Date().toISOString(),
            status: 'running',
            host: null,
            openPorts: [],
            services: [],
            osDetection: null,
            summary: {},
            reportFile: null
        };

        try {
            console.log('\n╔══════════════════════════════════════════════════════════════╗');
            console.log('║                                                              ║');
            console.log('║          🌐 NMAP NETWORK SCAN - STARTING 🌐                 ║');
            console.log('║                                                              ║');
            console.log('╚══════════════════════════════════════════════════════════════╝\n');

            // التحقق من التثبيت
            const nmapInstalled = await this.checkNmapInstalled();
            if (!nmapInstalled) {
                throw new Error('Nmap is not installed. Install: sudo apt install nmap -y');
            }

            // استخراج الهوست
            results.host = this.extractHost(target);

            // إنشاء مجلد التقارير
            const reportDir = path.join(__dirname, '../reports/nmap');
            await fs.ensureDir(reportDir);

            // تشغيل الفحص
            console.log(`🎯 Target: ${results.host}`);
            console.log('⏳ Running Nmap Scan (this may take 5-10 minutes)...\n');

            const scanResults = await this.runNmapScan(results.host, reportDir);
            results.reportFile = scanResults.reportFile;

            // تحليل النتائج
            const parsed = this.parseNmapResults(scanResults.stdout);
            results.openPorts = parsed.openPorts;
            results.services = parsed.services;
            results.osDetection = parsed.osDetection;

            results.summary = {
                totalPorts: results.openPorts.length,
                criticalServices: results.openPorts.filter(p => 
                    ['21', '22', '23', '3389', '445'].includes(p.port)
                ).length
            };

            results.status = 'completed';

            // عرض النتائج
            console.log('\n✅ Scan completed!\n');
            console.log('📊 Summary:');
            console.log(`   Open Ports: ${results.summary.totalPorts}`);
            console.log(`   Critical Services: ${results.summary.criticalServices}`);
            if (results.osDetection) {
                console.log(`   OS Detection: ${results.osDetection}`);
            }
            
            console.log('\n🔓 Open Ports:');
            results.openPorts.forEach(port => {
                console.log(`   ${port.port}/tcp - ${port.service} ${port.version}`);
            });

            console.log(`\n📄 Report: ${results.reportFile}`);

        } catch (error) {
            results.status = 'failed';
            results.error = error.message;
            console.error('\n❌ Error:', error.message);
        }

        return results;
    }
}

module.exports = NetworkPortScan;

// للتشغيل المباشر
if (require.main === module) {
    const test = new NetworkPortScan();
    const target = process.argv[2] || 'localhost';
    test.run(target).then(results => {
        console.log('\n' + JSON.stringify(results, null, 2));
    });
}

