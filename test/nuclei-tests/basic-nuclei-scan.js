/**
 * 🔍 Nuclei Basic Vulnerability Scanner
 * 
 * أداة Nuclei من ProjectDiscovery لاكتشاف الثغرات الأمنية
 * تعتمد على قوالب (Templates) جاهزة لفحص أنماط الثغرات
 * 
 * @category Security
 * @subcategory Vulnerability Scanning
 * @tool Nuclei
 */

const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'Nuclei Basic Vulnerability Scan',
  category: 'nuclei',
  description: 'فحص الثغرات الأمنية باستخدام Nuclei Templates',
  severity: 'high',
  tags: ['nuclei', 'vulnerability', 'security', 'templates'],
  
  /**
   * تشغيل فحص Nuclei الأساسي
   */
  async run(target = 'http://localhost:3000') {
    const results = {
      target,
      timestamp: new Date().toISOString(),
      tool: 'Nuclei',
      vulnerabilities: [],
      summary: {
        total: 0,
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
        info: 0
      }
    };

    try {
      // التحقق من تثبيت Nuclei
      const nucleiInstalled = await this.checkNucleiInstalled();
      if (!nucleiInstalled) {
        throw new Error('Nuclei غير مثبت. قم بتثبيته أولاً: sudo apt install nuclei -y');
      }

      // تحديث القوالب
      console.log('📦 تحديث Nuclei Templates...');
      await this.updateTemplates();

      // تشغيل الفحص الأساسي
      console.log(`🔍 بدء فحص ${target}...`);
      const scanResults = await this.runNucleiScan(target);
      
      // تحليل النتائج
      results.vulnerabilities = this.parseResults(scanResults);
      results.summary = this.calculateSummary(results.vulnerabilities);

      // حفظ النتائج
      await this.saveResults(results);

      return {
        success: true,
        results,
        message: `تم اكتشاف ${results.summary.total} ثغرة محتملة`
      };

    } catch (error) {
      return {
        success: false,
        error: error.message,
        results
      };
    }
  },

  /**
   * التحقق من تثبيت Nuclei
   */
  async checkNucleiInstalled() {
    return new Promise((resolve) => {
      exec('nuclei -version', (error) => {
        resolve(!error);
      });
    });
  },

  /**
   * تحديث قوالب Nuclei
   */
  async updateTemplates() {
    return new Promise((resolve, reject) => {
      exec('nuclei -update-templates', (error, stdout, stderr) => {
        if (error) {
          console.warn('⚠️ تحذير: فشل تحديث القوالب:', stderr);
        }
        resolve();
      });
    });
  },

  /**
   * تشغيل فحص Nuclei
   */
  async runNucleiScan(target, options = {}) {
    const {
      severity = 'critical,high,medium',
      templates = '',
      output = path.join(__dirname, '../reports/nuclei/scan-results.json')
    } = options;

    // إنشاء مجلد التقارير
    const reportDir = path.dirname(output);
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    return new Promise((resolve, reject) => {
      const cmd = `nuclei -u ${target} -severity ${severity} -json -o ${output}`;
      
      exec(cmd, { timeout: 300000 }, (error, stdout, stderr) => {
        if (error && error.code !== 1) {
          // Code 1 يعني لم يتم العثور على ثغرات (طبيعي)
          reject(error);
          return;
        }

        // قراءة النتائج من الملف
        try {
          if (fs.existsSync(output)) {
            const data = fs.readFileSync(output, 'utf8');
            const results = data.split('\n')
              .filter(line => line.trim())
              .map(line => JSON.parse(line));
            resolve(results);
          } else {
            resolve([]);
          }
        } catch (err) {
          reject(err);
        }
      });
    });
  },

  /**
   * تحليل نتائج Nuclei
   */
  parseResults(scanResults) {
    return scanResults.map(result => ({
      name: result.info?.name || 'Unknown',
      severity: result.info?.severity || 'info',
      description: result.info?.description || '',
      matched: result['matched-at'] || result.host,
      template: result['template-id'] || '',
      tags: result.info?.tags || [],
      reference: result.info?.reference || [],
      timestamp: result.timestamp
    }));
  },

  /**
   * حساب ملخص النتائج
   */
  calculateSummary(vulnerabilities) {
    const summary = {
      total: vulnerabilities.length,
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      info: 0
    };

    vulnerabilities.forEach(vuln => {
      const severity = vuln.severity.toLowerCase();
      if (summary.hasOwnProperty(severity)) {
        summary[severity]++;
      }
    });

    return summary;
  },

  /**
   * حفظ النتائج
   */
  async saveResults(results) {
    const outputPath = path.join(__dirname, '../reports/nuclei/latest-scan.json');
    const reportDir = path.dirname(outputPath);
    
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
    console.log(`✅ تم حفظ النتائج في: ${outputPath}`);
  }
};

