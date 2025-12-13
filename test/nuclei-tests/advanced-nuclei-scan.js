/**
 * 🔍 Nuclei Advanced Vulnerability Scanner
 * 
 * فحص متقدم باستخدام قوالب مخصصة وخيارات متقدمة
 * 
 * @category Security
 * @subcategory Advanced Vulnerability Scanning
 * @tool Nuclei
 */

const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'Nuclei Advanced Vulnerability Scan',
  category: 'nuclei-advanced',
  description: 'فحص متقدم للثغرات مع قوالب مخصصة وخيارات متقدمة',
  severity: 'critical',
  tags: ['nuclei', 'advanced', 'custom-templates', 'deep-scan'],
  
  /**
   * تشغيل فحص Nuclei المتقدم
   */
  async run(target = 'http://localhost:3000', options = {}) {
    const {
      templates = ['cves', 'vulnerabilities', 'exposures', 'misconfigurations'],
      severity = 'critical,high,medium,low',
      concurrency = 25,
      rateLimit = 150,
      timeout = 5,
      retries = 1
    } = options;

    const results = {
      target,
      timestamp: new Date().toISOString(),
      tool: 'Nuclei Advanced',
      options: { templates, severity, concurrency, rateLimit },
      vulnerabilities: [],
      statistics: {
        templatesUsed: 0,
        requestsSent: 0,
        duration: 0
      },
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
      console.log('🚀 بدء الفحص المتقدم...');
      const startTime = Date.now();

      // تشغيل الفحص لكل فئة من القوالب
      for (const templateType of templates) {
        console.log(`📋 فحص باستخدام قوالب: ${templateType}`);
        const scanResults = await this.runAdvancedScan(target, {
          templateType,
          severity,
          concurrency,
          rateLimit,
          timeout,
          retries
        });
        
        results.vulnerabilities.push(...scanResults);
      }

      results.statistics.duration = ((Date.now() - startTime) / 1000).toFixed(2);
      results.summary = this.calculateSummary(results.vulnerabilities);

      // حفظ النتائج
      await this.saveResults(results);

      return {
        success: true,
        results,
        message: `تم اكتشاف ${results.summary.total} ثغرة في ${results.statistics.duration}s`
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
   * تشغيل فحص متقدم
   */
  async runAdvancedScan(target, options) {
    const {
      templateType,
      severity,
      concurrency,
      rateLimit,
      timeout,
      retries
    } = options;

    const output = path.join(__dirname, `../reports/nuclei/${templateType}-scan.json`);
    const reportDir = path.dirname(output);
    
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    return new Promise((resolve, reject) => {
      const cmd = `nuclei -u ${target} \
        -t ${templateType} \
        -severity ${severity} \
        -c ${concurrency} \
        -rl ${rateLimit} \
        -timeout ${timeout} \
        -retries ${retries} \
        -json \
        -o ${output}`;
      
      exec(cmd, { timeout: 600000 }, (error, stdout, stderr) => {
        if (error && error.code !== 1) {
          console.warn(`⚠️ تحذير في ${templateType}:`, stderr);
        }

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
          resolve([]);
        }
      });
    });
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
      const severity = (vuln.info?.severity || 'info').toLowerCase();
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
    const outputPath = path.join(__dirname, '../reports/nuclei/advanced-scan.json');
    fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
    console.log(`✅ تم حفظ النتائج في: ${outputPath}`);
  }
};

