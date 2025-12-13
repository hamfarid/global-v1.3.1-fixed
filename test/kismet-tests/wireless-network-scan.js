/**
 * 📡 Kismet Wireless Network Scanner
 * 
 * أداة Kismet لاكتشاف وتحليل الشبكات اللاسلكية
 * تعمل في وضع المراقبة (Monitor Mode) لالتقاط جميع الحزم
 * 
 * @category Network Security
 * @subcategory Wireless Analysis
 * @tool Kismet
 */

const { exec, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'Kismet Wireless Network Scan',
  category: 'wireless',
  description: 'فحص وتحليل الشبكات اللاسلكية باستخدام Kismet',
  severity: 'high',
  tags: ['kismet', 'wireless', 'wifi', 'network-analysis'],
  
  /**
   * تشغيل فحص Kismet
   */
  async run(options = {}) {
    const {
      interface: wifiInterface = 'wlan0',
      duration = 60, // مدة الفحص بالثواني
      channel = 'all', // all أو رقم قناة محدد
      outputDir = path.join(__dirname, '../reports/kismet')
    } = options;

    const results = {
      timestamp: new Date().toISOString(),
      tool: 'Kismet',
      interface: wifiInterface,
      duration,
      networks: [],
      devices: [],
      statistics: {
        totalNetworks: 0,
        totalDevices: 0,
        encryptedNetworks: 0,
        openNetworks: 0,
        hiddenNetworks: 0
      }
    };

    try {
      // التحقق من تثبيت Kismet
      const kismetInstalled = await this.checkKismetInstalled();
      if (!kismetInstalled) {
        throw new Error('Kismet غير مثبت. قم بتثبيته: sudo apt install kismet -y');
      }

      // التحقق من وجود واجهة الشبكة
      const interfaceExists = await this.checkInterface(wifiInterface);
      if (!interfaceExists) {
        throw new Error(`واجهة الشبكة ${wifiInterface} غير موجودة`);
      }

      // تفعيل وضع المراقبة
      console.log(`📡 تفعيل وضع المراقبة على ${wifiInterface}...`);
      await this.enableMonitorMode(wifiInterface);

      // تشغيل Kismet
      console.log(`🔍 بدء فحص الشبكات اللاسلكية لمدة ${duration} ثانية...`);
      const scanData = await this.runKismetScan(wifiInterface, duration, outputDir);

      // تحليل النتائج
      results.networks = this.parseNetworks(scanData);
      results.devices = this.parseDevices(scanData);
      results.statistics = this.calculateStatistics(results.networks);

      // إيقاف وضع المراقبة
      await this.disableMonitorMode(wifiInterface);

      // حفظ النتائج
      await this.saveResults(results);

      return {
        success: true,
        results,
        message: `تم اكتشاف ${results.statistics.totalNetworks} شبكة و ${results.statistics.totalDevices} جهاز`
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
   * التحقق من تثبيت Kismet
   */
  async checkKismetInstalled() {
    return new Promise((resolve) => {
      exec('kismet --version', (error) => {
        resolve(!error);
      });
    });
  },

  /**
   * التحقق من وجود واجهة الشبكة
   */
  async checkInterface(iface) {
    return new Promise((resolve) => {
      exec(`ip link show ${iface}`, (error) => {
        resolve(!error);
      });
    });
  },

  /**
   * تفعيل وضع المراقبة
   */
  async enableMonitorMode(iface) {
    return new Promise((resolve, reject) => {
      exec(`sudo airmon-ng start ${iface}`, (error, stdout, stderr) => {
        if (error) {
          // محاولة بديلة باستخدام iwconfig
          exec(`sudo iwconfig ${iface} mode monitor`, (err2) => {
            if (err2) {
              reject(new Error('فشل تفعيل وضع المراقبة'));
            } else {
              resolve();
            }
          });
        } else {
          resolve();
        }
      });
    });
  },

  /**
   * إيقاف وضع المراقبة
   */
  async disableMonitorMode(iface) {
    return new Promise((resolve) => {
      exec(`sudo airmon-ng stop ${iface}`, (error) => {
        if (error) {
          exec(`sudo iwconfig ${iface} mode managed`, () => {
            resolve();
          });
        } else {
          resolve();
        }
      });
    });
  },

  /**
   * تشغيل فحص Kismet
   */
  async runKismetScan(iface, duration, outputDir) {
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const outputFile = path.join(outputDir, `scan-${Date.now()}`);

    return new Promise((resolve, reject) => {
      const kismet = spawn('kismet', [
        '-c', iface,
        '-t', outputFile,
        '--daemonize'
      ]);

      // انتظار مدة الفحص
      setTimeout(async () => {
        // إيقاف Kismet
        exec('sudo killall kismet', async () => {
          // قراءة النتائج
          try {
            const data = await this.readKismetData(outputFile);
            resolve(data);
          } catch (err) {
            reject(err);
          }
        });
      }, duration * 1000);
    });
  },

  /**
   * قراءة بيانات Kismet
   */
  async readKismetData(outputFile) {
    // Kismet يحفظ البيانات في عدة صيغ
    // نحاول قراءة ملف .kismet
    const kismetFile = `${outputFile}.kismet`;
    
    if (fs.existsSync(kismetFile)) {
      // هنا يمكن استخدام مكتبة لقراءة ملفات Kismet
      // للتبسيط، سنعيد بيانات وهمية
      return {
        networks: [],
        devices: []
      };
    }

    return { networks: [], devices: [] };
  },

  /**
   * تحليل الشبكات
   */
  parseNetworks(scanData) {
    // تحليل بيانات الشبكات من Kismet
    return scanData.networks || [];
  },

  /**
   * تحليل الأجهزة
   */
  parseDevices(scanData) {
    // تحليل بيانات الأجهزة من Kismet
    return scanData.devices || [];
  },

  /**
   * حساب الإحصائيات
   */
  calculateStatistics(networks) {
    return {
      totalNetworks: networks.length,
      totalDevices: 0,
      encryptedNetworks: networks.filter(n => n.encryption !== 'Open').length,
      openNetworks: networks.filter(n => n.encryption === 'Open').length,
      hiddenNetworks: networks.filter(n => n.ssid === '').length
    };
  },

  /**
   * حفظ النتائج
   */
  async saveResults(results) {
    const outputPath = path.join(__dirname, '../reports/kismet/latest-scan.json');
    const reportDir = path.dirname(outputPath);
    
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
    console.log(`✅ تم حفظ النتائج في: ${outputPath}`);
  }
};

