const https = require('https');
const logger = require('../utils/logger');
const tls = require('tls');

class SslAnalyzer {
  constructor(targetUrl) {
    this.targetUrl = targetUrl;
    const url = new URL(targetUrl);
    this.hostname = url.hostname;
    this.port = url.port || 443;
    this.isHttps = url.protocol === 'https:';
  }

  async analyze() {
    const results = {
      timestamp: new Date().toISOString(),
      hostname: this.hostname,
      isHttps: this.isHttps,
      certificate: null,
      tlsVersion: null,
      cipher: null,
      grade: null,
      errors: []
    };

    if (!this.isHttps) {
      results.errors.push({ type: 'PROTOCOL', error: 'Target URL is not HTTPS' });
      results.grade = 'F';
      return results;
    }

    try {
      const certInfo = await this.getCertificateInfo();
      
      results.certificate = {
        subject: certInfo.subject,
        issuer: certInfo.issuer,
        validFrom: certInfo.valid_from,
        validTo: certInfo.valid_to,
        daysRemaining: this.getDaysRemaining(certInfo.valid_to),
        serialNumber: certInfo.serialNumber,
        fingerprint: certInfo.fingerprint
      };

      results.tlsVersion = certInfo.protocol;
      results.cipher = certInfo.cipher;
      
      // Calculate grade
      results.grade = this.calculateGrade(certInfo);

    } catch (error) {
      results.errors.push({ type: 'SSL', error: error.message });
      results.grade = 'F';
    }

    return results;
  }

  getCertificateInfo() {
    return new Promise((resolve, reject) => {
      const options = {
        host: this.hostname,
        port: this.port,
        method: 'GET',
        rejectUnauthorized: false,
        agent: false
      };

      const req = https.request(options, (res) => {
        const cert = res.socket.getPeerCertificate();
        const protocol = res.socket.getProtocol();
        const cipher = res.socket.getCipher();
        
        if (!cert || Object.keys(cert).length === 0) {
          reject(new Error('No certificate found'));
          return;
        }

        resolve({
          subject: cert.subject,
          issuer: cert.issuer,
          valid_from: cert.valid_from,
          valid_to: cert.valid_to,
          serialNumber: cert.serialNumber,
          fingerprint: cert.fingerprint,
          protocol: protocol,
          cipher: cipher
        });
      });

      req.on('error', (err) => {
        reject(err);
      });

      req.end();
    });
  }

  getDaysRemaining(validTo) {
    const expiryDate = new Date(validTo);
    const now = new Date();
    const diffTime = expiryDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  calculateGrade(certInfo) {
    let score = 100;

    // Check TLS version
    if (certInfo.protocol === 'TLSv1.3') {
      score += 0; // Perfect
    } else if (certInfo.protocol === 'TLSv1.2') {
      score -= 5;
    } else {
      score -= 30; // Old TLS
    }

    // Check certificate validity
    const daysRemaining = this.getDaysRemaining(certInfo.valid_to);
    if (daysRemaining < 0) {
      score -= 50; // Expired
    } else if (daysRemaining < 30) {
      score -= 20; // Expiring soon
    }

    // Check cipher strength
    if (certInfo.cipher && certInfo.cipher.name) {
      if (certInfo.cipher.name.includes('AES256')) {
        score += 0; // Strong
      } else if (certInfo.cipher.name.includes('AES128')) {
        score -= 5;
      } else {
        score -= 15; // Weak cipher
      }
    }

    // Convert score to grade
    if (score >= 95) return 'A+';
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  }
}

module.exports = SslAnalyzer;

