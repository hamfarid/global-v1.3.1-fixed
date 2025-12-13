const https = require('https');
const logger = require('../utils/logger');
const http = require('http');

class SecurityAnalyzer {
  constructor(targetUrl) {
    this.targetUrl = targetUrl;
  }

  async analyze() {
    const results = {
      timestamp: new Date().toISOString(),
      targetUrl: this.targetUrl,
      securityHeaders: {},
      securityScore: 0,
      vulnerabilities: [],
      recommendations: [],
      errors: []
    };

    try {
      const response = await this.fetchHeaders();
      
      // Analyze security headers
      results.securityHeaders = this.analyzeSecurityHeaders(response.headers);
      
      // Calculate security score
      results.securityScore = this.calculateSecurityScore(results.securityHeaders);
      
      // Generate recommendations
      results.recommendations = this.generateRecommendations(results.securityHeaders);
      
      // Check for common vulnerabilities
      results.vulnerabilities = this.checkVulnerabilities(response);

    } catch (error) {
      results.errors.push({ type: 'SECURITY', error: error.message });
    }

    return results;
  }

  fetchHeaders() {
    return new Promise((resolve, reject) => {
      const url = new URL(this.targetUrl);
      const protocol = url.protocol === 'https:' ? https : http;

      const options = {
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        path: url.pathname,
        method: 'HEAD',
        rejectUnauthorized: false
      };

      const req = protocol.request(options, (res) => {
        resolve({
          headers: res.headers,
          statusCode: res.statusCode
        });
      });

      req.on('error', (err) => {
        reject(err);
      });

      req.end();
    });
  }

  analyzeSecurityHeaders(headers) {
    return {
      'Strict-Transport-Security': {
        present: !!headers['strict-transport-security'],
        value: headers['strict-transport-security'] || null,
        score: headers['strict-transport-security'] ? 10 : 0
      },
      'Content-Security-Policy': {
        present: !!headers['content-security-policy'],
        value: headers['content-security-policy'] || null,
        score: headers['content-security-policy'] ? 15 : 0
      },
      'X-Frame-Options': {
        present: !!headers['x-frame-options'],
        value: headers['x-frame-options'] || null,
        score: headers['x-frame-options'] ? 10 : 0
      },
      'X-Content-Type-Options': {
        present: !!headers['x-content-type-options'],
        value: headers['x-content-type-options'] || null,
        score: headers['x-content-type-options'] ? 10 : 0
      },
      'Referrer-Policy': {
        present: !!headers['referrer-policy'],
        value: headers['referrer-policy'] || null,
        score: headers['referrer-policy'] ? 10 : 0
      },
      'Permissions-Policy': {
        present: !!headers['permissions-policy'],
        value: headers['permissions-policy'] || null,
        score: headers['permissions-policy'] ? 10 : 0
      },
      'X-XSS-Protection': {
        present: !!headers['x-xss-protection'],
        value: headers['x-xss-protection'] || null,
        score: headers['x-xss-protection'] ? 5 : 0
      }
    };
  }

  calculateSecurityScore(securityHeaders) {
    let totalScore = 0;
    let maxScore = 70;

    for (const header of Object.values(securityHeaders)) {
      totalScore += header.score;
    }

    // Convert to percentage
    return Math.round((totalScore / maxScore) * 100);
  }

  generateRecommendations(securityHeaders) {
    const recommendations = [];

    if (!securityHeaders['Strict-Transport-Security'].present) {
      recommendations.push({
        severity: 'HIGH',
        header: 'Strict-Transport-Security',
        message: 'إضافة HSTS لفرض HTTPS',
        example: 'Strict-Transport-Security: max-age=31536000; includeSubDomains'
      });
    }

    if (!securityHeaders['Content-Security-Policy'].present) {
      recommendations.push({
        severity: 'HIGH',
        header: 'Content-Security-Policy',
        message: 'إضافة CSP للحماية من XSS',
        example: "Content-Security-Policy: default-src 'self'"
      });
    }

    if (!securityHeaders['X-Frame-Options'].present) {
      recommendations.push({
        severity: 'MEDIUM',
        header: 'X-Frame-Options',
        message: 'إضافة X-Frame-Options للحماية من Clickjacking',
        example: 'X-Frame-Options: DENY'
      });
    }

    if (!securityHeaders['X-Content-Type-Options'].present) {
      recommendations.push({
        severity: 'MEDIUM',
        header: 'X-Content-Type-Options',
        message: 'إضافة X-Content-Type-Options لمنع MIME sniffing',
        example: 'X-Content-Type-Options: nosniff'
      });
    }

    return recommendations;
  }

  checkVulnerabilities(response) {
    const vulnerabilities = [];

    // Check for server information disclosure
    if (response.headers.server) {
      vulnerabilities.push({
        type: 'INFO_DISCLOSURE',
        severity: 'LOW',
        message: 'Server header يكشف معلومات عن الخادم',
        value: response.headers.server
      });
    }

    // Check for X-Powered-By
    if (response.headers['x-powered-by']) {
      vulnerabilities.push({
        type: 'INFO_DISCLOSURE',
        severity: 'LOW',
        message: 'X-Powered-By header يكشف معلومات عن التقنية المستخدمة',
        value: response.headers['x-powered-by']
      });
    }

    return vulnerabilities;
  }
}

module.exports = SecurityAnalyzer;

