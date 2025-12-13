/**
 * 🎯 Nuclei Custom Templates Scanner
 * 
 * فحص باستخدام قوالب مخصصة (Custom Templates)
 * يمكن إنشاء قوالب خاصة لفحص ثغرات محددة
 * 
 * @category Security
 * @subcategory Custom Vulnerability Scanning
 * @tool Nuclei
 */

const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'Nuclei Custom Templates Scan',
  category: 'nuclei-custom',
  description: 'فحص باستخدام قوالب Nuclei مخصصة',
  severity: 'high',
  tags: ['nuclei', 'custom-templates', 'targeted-scan'],
  
  /**
   * تشغيل فحص بقوالب مخصصة
   */
  async run(target = 'http://localhost:3000', customTemplates = []) {
    const results = {
      target,
      timestamp: new Date().toISOString(),
      tool: 'Nuclei Custom Templates',
      customTemplates,
      vulnerabilities: [],
      summary: {
        total: 0,
        byTemplate: {}
      }
    };

    try {
      // إنشاء قوالب مخصصة إذا لم تكن موجودة
      if (customTemplates.length === 0) {
        customTemplates = await this.createDefaultCustomTemplates();
      }

      // تشغيل الفحص لكل قالب
      for (const template of customTemplates) {
        console.log(`📋 فحص باستخدام قالب: ${template}`);
        const scanResults = await this.runCustomTemplateScan(target, template);
        
        results.vulnerabilities.push(...scanResults);
        results.summary.byTemplate[template] = scanResults.length;
      }

      results.summary.total = results.vulnerabilities.length;

      // حفظ النتائج
      await this.saveResults(results);

      return {
        success: true,
        results,
        message: `تم اكتشاف ${results.summary.total} ثغرة باستخدام ${customTemplates.length} قالب مخصص`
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
   * إنشاء قوالب مخصصة افتراضية
   */
  async createDefaultCustomTemplates() {
    const templatesDir = path.join(__dirname, 'custom-templates');
    if (!fs.existsSync(templatesDir)) {
      fs.mkdirSync(templatesDir, { recursive: true });
    }

    // قالب لفحص XSS
    const xssTemplate = {
      id: 'custom-xss-check',
      info: {
        name: 'Custom XSS Detection',
        author: 'Testing Dashboard',
        severity: 'high',
        description: 'فحص مخصص لثغرات XSS',
        tags: ['xss', 'custom']
      },
      requests: [{
        method: 'GET',
        path: ['{{BaseURL}}/?q=<script>alert(1)</script>'],
        matchers: [{
          type: 'word',
          words: ['<script>alert(1)</script>'],
          part: 'body'
        }]
      }]
    };

    // قالب لفحص SQL Injection
    const sqlTemplate = {
      id: 'custom-sqli-check',
      info: {
        name: 'Custom SQL Injection Detection',
        author: 'Testing Dashboard',
        severity: 'critical',
        description: 'فحص مخصص لثغرات SQL Injection',
        tags: ['sqli', 'custom']
      },
      requests: [{
        method: 'GET',
        path: ['{{BaseURL}}/?id=1\' OR \'1\'=\'1'],
        matchers: [{
          type: 'word',
          words: ['SQL syntax', 'mysql_fetch', 'Warning: mysql'],
          part: 'body',
          condition: 'or'
        }]
      }]
    };

    // حفظ القوالب
    const templates = [
      { name: 'custom-xss.yaml', content: xssTemplate },
      { name: 'custom-sqli.yaml', content: sqlTemplate }
    ];

    const templatePaths = [];
    for (const template of templates) {
      const templatePath = path.join(templatesDir, template.name);
      fs.writeFileSync(templatePath, JSON.stringify(template.content, null, 2));
      templatePaths.push(templatePath);
    }

    return templatePaths;
  },

  /**
   * تشغيل فحص بقالب مخصص
   */
  async runCustomTemplateScan(target, templatePath) {
    const output = path.join(__dirname, '../reports/nuclei/custom-scan.json');
    const reportDir = path.dirname(output);
    
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    return new Promise((resolve, reject) => {
      const cmd = `nuclei -u ${target} -t ${templatePath} -json -o ${output}`;
      
      exec(cmd, { timeout: 300000 }, (error, stdout, stderr) => {
        if (error && error.code !== 1) {
          console.warn('⚠️ تحذير:', stderr);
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
   * حفظ النتائج
   */
  async saveResults(results) {
    const outputPath = path.join(__dirname, '../reports/nuclei/custom-templates-scan.json');
    const reportDir = path.dirname(outputPath);
    
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
    console.log(`✅ تم حفظ النتائج في: ${outputPath}`);
  }
};

